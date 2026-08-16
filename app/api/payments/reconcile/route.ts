// app/api/payments/reconcile/route.ts
import { NextRequest, NextResponse } from "next/server";
import { and, eq, lt } from "drizzle-orm";
import { db } from "@/lib/db";
import { payments, subscriptions } from "@/lib/db/schema";
import { settlePendingPayment } from "@/lib/mpesa/settle";
import * as Sentry from "@sentry/nextjs";

/**
 * Housekeeping sweep — run on a schedule.
 *
 * Two jobs:
 *  1. Settle payments left `pending` — a user who paid but whose callback was
 *     lost would otherwise never be granted what they bought. The status
 *     endpoint covers the case where the browser is still polling; this covers
 *     the user who closed the tab.
 *  2. Expire subscriptions past their endDate, so `getUserTier` stops
 *     reporting a paid tier for someone who has lapsed.
 *
 * Protected by CRON_SECRET rather than a session, since no user is present.
 *
 * Exposed on both POST and GET: this mutates state, so POST is the honest verb
 * and is what .github/workflows/reconcile.yml uses — but several hosted cron
 * services (Vercel Cron among them) can only issue GET, and a scheduler that
 * silently 405s is worse than an unfashionable verb. Both are gated on the
 * same secret.
 */

/** Give the STK prompt time to be answered before chasing it. */
const PENDING_GRACE_MS = 5 * 60 * 1000;

export async function GET(req: NextRequest) {
  return handleReconcile(req);
}

export async function POST(req: NextRequest) {
  return handleReconcile(req);
}

async function handleReconcile(req: NextRequest) {
  const secret = process.env.CRON_SECRET;

  if (!secret) {
    return NextResponse.json(
      { error: "CRON_SECRET is not configured" },
      { status: 503 }
    );
  }

  if (req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const cutoff = new Date(Date.now() - PENDING_GRACE_MS);

    const stale = await db
      .select()
      .from(payments)
      .where(and(eq(payments.status, "pending"), lt(payments.createdAt, cutoff)))
      .limit(100);

    let settled = 0;
    for (const payment of stale) {
      const result = await settlePendingPayment(payment);
      if (result.status !== "pending") settled++;
    }

    const expired = await db
      .update(subscriptions)
      .set({ status: "expired", updatedAt: new Date() })
      .where(
        and(
          eq(subscriptions.status, "active"),
          lt(subscriptions.endDate, new Date())
        )
      )
      .returning({ id: subscriptions.id });

    return NextResponse.json({
      success: true,
      pendingChecked: stale.length,
      settled,
      expired: expired.length,
    });
  } catch (error) {
    Sentry.captureException(error);
    console.error("Reconciliation error:", error);

    return NextResponse.json({ error: "Reconciliation failed" }, { status: 500 });
  }
}
