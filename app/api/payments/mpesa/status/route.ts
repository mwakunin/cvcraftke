// app/api/payments/mpesa/status/route.ts
import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { payments } from "@/lib/db/schema";
import { auth } from "@/lib/auth/auth";
import { settlePendingPayment } from "@/lib/mpesa/settle";
import { getUserTier } from "@/lib/subscription";
import * as Sentry from "@sentry/nextjs";

/**
 * Polled by the client while the PIN prompt is on the user's phone.
 *
 * If the row is still pending, ask Safaricom directly — that way a callback
 * that never arrives doesn't leave a paying user stuck.
 */
export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const checkoutRequestId = req.nextUrl.searchParams.get("checkoutRequestId");

    if (!checkoutRequestId) {
      return NextResponse.json(
        { error: "checkoutRequestId is required" },
        { status: 400 }
      );
    }

    // Scope by userId so one user cannot read another's payment.
    const [payment] = await db
      .select()
      .from(payments)
      .where(
        and(
          eq(payments.checkoutRequestId, checkoutRequestId),
          eq(payments.userId, session.user.id)
        )
      )
      .limit(1);

    if (!payment) {
      return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    }

    const settled = await settlePendingPayment(payment);

    return NextResponse.json({
      status: settled.status,
      resultDesc: settled.resultDesc,
      mpesaReceiptNumber: settled.mpesaReceiptNumber,
      // Let the client flip the UI the moment the tier actually changes.
      tier: await getUserTier(session.user.id),
    });
  } catch (error) {
    Sentry.captureException(error);
    console.error("M-Pesa status error:", error);

    return NextResponse.json(
      { error: "Could not check payment status" },
      { status: 500 }
    );
  }
}
