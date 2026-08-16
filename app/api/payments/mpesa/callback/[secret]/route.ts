// app/api/payments/mpesa/callback/[secret]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { payments } from "@/lib/db/schema";
import { resultCodeToStatus } from "@/lib/mpesa/client";
import { isValidCallbackSecret } from "@/lib/mpesa/callback-url";
import { fulfilPayment } from "@/lib/mpesa/fulfil";
import * as Sentry from "@sentry/nextjs";

/**
 * M-Pesa STK callback.
 *
 * This is an UNAUTHENTICATED public endpoint — Safaricom does not sign its
 * callbacks. Three rules hold it together, and all three matter:
 *
 *  1. The body is never trusted for user, plan, or amount. Everything that
 *     decides what a payment buys is read back from our own `payments` row,
 *     keyed on CheckoutRequestID. The body supplies only the result code and
 *     the receipt number.
 *  2. It is idempotent. Safaricom retries, so a row that already reached a
 *     terminal state is a no-op — a subscription must never be extended twice.
 *  3. The path carries an unguessable secret.
 *
 * It always answers 200 to Safaricom: a non-2xx just triggers more retries, and
 * failures are ours to see in Sentry, not theirs to act on.
 */

interface CallbackMetadataItem {
  Name: string;
  Value?: string | number;
}

function readMetadata(
  items: CallbackMetadataItem[] | undefined,
  name: string
): string | null {
  const found = items?.find((item) => item.Name === name);
  return found?.Value != null ? String(found.Value) : null;
}

// Safaricom expects this exact acknowledgement shape.
const ACK = { ResultCode: 0, ResultDesc: "Accepted" };

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ secret: string }> }
) {
  try {
    const { secret } = await params;

    if (!isValidCallbackSecret(secret)) {
      // Don't reveal whether the path merely 404s or failed a secret check.
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const body = await req.json();
    const stk = body?.Body?.stkCallback;

    if (!stk?.CheckoutRequestID) {
      console.warn("M-Pesa callback with no stkCallback body", body);
      return NextResponse.json(ACK);
    }

    const checkoutRequestId: string = stk.CheckoutRequestID;
    const resultCode = Number(stk.ResultCode);
    const resultDesc: string = stk.ResultDesc ?? "";

    const [payment] = await db
      .select()
      .from(payments)
      .where(eq(payments.checkoutRequestId, checkoutRequestId))
      .limit(1);

    // Rule 1: unknown CheckoutRequestID means this did not come from a push we
    // made. A forged callback lands here and grants nothing.
    if (!payment) {
      console.warn(
        "M-Pesa callback for unknown CheckoutRequestID",
        checkoutRequestId
      );
      return NextResponse.json(ACK);
    }

    // Rule 2: already settled — Safaricom is retrying. Do nothing.
    if (payment.status !== "pending") {
      return NextResponse.json(ACK);
    }

    const status = resultCodeToStatus(resultCode);
    const receipt = readMetadata(
      stk.CallbackMetadata?.Item,
      "MpesaReceiptNumber"
    );

    // Rule 2 continued: this UPDATE is conditional on the row still being
    // pending, so a retry that races the first delivery updates zero rows and
    // cannot fulfil twice.
    const [updated] = await db
      .update(payments)
      .set({
        status,
        resultCode,
        resultDesc,
        mpesaReceiptNumber: receipt,
        completedAt: new Date(),
      })
      .where(and(eq(payments.id, payment.id), eq(payments.status, "pending")))
      .returning();

    if (!updated || status !== "success") {
      return NextResponse.json(ACK);
    }

    // Shared with the STK-query path so a lost callback settles identically.
    await fulfilPayment(updated);

    return NextResponse.json(ACK);
  } catch (error) {
    Sentry.captureException(error);
    console.error("M-Pesa callback error:", error);

    // Still acknowledge — a 5xx only makes Safaricom retry a broken request.
    return NextResponse.json(ACK);
  }
}
