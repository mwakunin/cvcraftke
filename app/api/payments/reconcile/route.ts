// app/api/payments/reconcile/route.ts
import { NextRequest, NextResponse } from "next/server";
import { and, asc, eq, inArray, isNotNull, isNull, lt, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { payments, subscriptions } from "@/lib/db/schema";
import { settlePayment } from "@/lib/mpesa/settle";
import * as Sentry from "@sentry/nextjs";

/**
 * Housekeeping sweep — run on a schedule.
 *
 * Four jobs:
 *  1. Settle payments left `pending` — a user who paid but whose callback was
 *     lost would otherwise never be granted what they bought. The status
 *     endpoint covers the case where the browser is still polling; this covers
 *     the user who closed the tab.
 *  2. Retry payments that succeeded but were never delivered.
 *  3. Give up on pushes that never got an answer, so they don't fill every
 *     sweep. A late callback can still turn one into a success.
 *  4. Expire subscriptions past their endDate, so `getUserTier` stops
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

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * For a push we have no id for, so only a callback can settle it. A prompt
 * lasts about a minute; a day is far past any delayed callback.
 */
const NO_ID_GIVE_UP_MS = DAY_MS;

/**
 * For a push we can ask about. Marking it failed is the end of asking, and the
 * customer may have paid, so an outage at Safaricom must not get us there.
 */
const NO_ANSWER_GIVE_UP_MS = 7 * DAY_MS;

/** Per sweep, for each kind of work. Oldest first, so nothing is starved. */
const BATCH_SIZE = 100;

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
    const now = Date.now();

    const undelivered = await db
      .select()
      .from(payments)
      .where(
        and(
          eq(payments.status, "success"),
          isNull(payments.fulfilledAt),
          // No account left to deliver to once the user has been deleted.
          isNotNull(payments.userId)
        )
      )
      .orderBy(asc(payments.createdAt))
      .limit(BATCH_SIZE);

    const stale = await db
      .select()
      .from(payments)
      .where(
        and(
          eq(payments.status, "pending"),
          isNotNull(payments.checkoutRequestId),
          lt(payments.createdAt, new Date(now - PENDING_GRACE_MS))
        )
      )
      .orderBy(asc(payments.createdAt))
      .limit(BATCH_SIZE);

    let settled = 0;
    let delivered = 0;
    // Old payments that were asked about just now, still without an answer.
    const unanswered: string[] = [];

    // One bad row must not stop the rest from being looked at.
    for (const payment of [...undelivered, ...stale]) {
      try {
        const result = await settlePayment(payment);
        if (result.fulfilledAt) delivered++;
        if (payment.status !== "pending") continue;

        if (result.status !== "pending") settled++;
        else if (payment.createdAt.getTime() < now - NO_ANSWER_GIVE_UP_MS) {
          unanswered.push(payment.id);
        }
      } catch (error) {
        Sentry.captureException(error, { extra: { paymentId: payment.id } });
        console.error(`Could not settle payment ${payment.id}:`, error);
      }
    }

    // Conditional on `pending`, so a callback that lands meanwhile wins.
    const abandoned = await db
      .update(payments)
      .set({
        status: "failed",
        resultDesc: "Safaricom never confirmed it",
        completedAt: new Date(),
      })
      .where(
        and(
          eq(payments.status, "pending"),
          or(
            inArray(payments.id, unanswered),
            and(
              isNull(payments.checkoutRequestId),
              lt(payments.createdAt, new Date(now - NO_ID_GIVE_UP_MS))
            )
          )
        )
      )
      .returning({ id: payments.id });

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
      undeliveredFound: undelivered.length,
      delivered,
      abandoned: abandoned.length,
      expired: expired.length,
    });
  } catch (error) {
    Sentry.captureException(error);
    console.error("Reconciliation error:", error);

    return NextResponse.json({ error: "Reconciliation failed" }, { status: 500 });
  }
}
