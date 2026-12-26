// app/api/payments/mpesa/callback/[secret]/[paymentId]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { payments } from "@/lib/db/schema";
import { isValidCallbackSecret } from "@/lib/mpesa/callback-url";
import { recordPaymentResult } from "@/lib/mpesa/settle";
import * as Sentry from "@sentry/nextjs";

/**
 * M-Pesa STK callback.
 *
 * This is an UNAUTHENTICATED public endpoint — Safaricom does not sign its
 * callbacks. Three rules hold it together, and all three matter:
 *
 *  1. The body is never trusted for user, plan, or amount. Everything that
 *     decides what a payment buys is read back from our own `payments` row,
 *     found by the id we put in the URL. The body supplies only the result code
 *     and the receipt number, and its CheckoutRequestID has to match the row's.
 *  2. It is idempotent. Safaricom retries, and the status poll may already have
 *     settled the row; `recordPaymentResult` takes a row lock and delivers a
 *     purchase once however many times it is called.
 *  3. The path carries an unguessable secret.
 *
 * It always answers 200 to Safaricom: a non-2xx just triggers more retries, and
 * failures are ours to see in Sentry, not theirs to act on.
 */

const callbackSchema = z.object({
  Body: z.object({
    stkCallback: z.object({
      CheckoutRequestID: z.string().min(1),
      ResultCode: z.coerce.number().int(),
      ResultDesc: z.string().optional(),
      CallbackMetadata: z
        .object({
          Item: z.array(
            z.object({
              Name: z.string(),
              Value: z.union([z.string(), z.number()]).nullish(),
            })
          ),
        })
        .optional(),
    }),
  }),
});

// Safaricom expects this exact acknowledgement shape.
const ACK = { ResultCode: 0, ResultDesc: "Accepted" };

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ secret: string; paymentId: string }> }
) {
  try {
    const { secret, paymentId } = await params;

    if (!isValidCallbackSecret(secret)) {
      // Don't reveal whether the path merely 404s or failed a secret check.
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const parsed = callbackSchema.safeParse(await req.json());

    if (!parsed.success || !z.uuid().safeParse(paymentId).success) {
      console.warn("M-Pesa callback we could not read", { paymentId });
      return NextResponse.json(ACK);
    }

    const stk = parsed.data.Body.stkCallback;

    const [payment] = await db
      .select({ checkoutRequestId: payments.checkoutRequestId })
      .from(payments)
      .where(eq(payments.id, paymentId))
      .limit(1);

    // Rule 1: a forged callback lands here and grants nothing.
    if (
      !payment ||
      (payment.checkoutRequestId &&
        payment.checkoutRequestId !== stk.CheckoutRequestID)
    ) {
      console.warn("M-Pesa callback does not match a payment", {
        paymentId,
        checkoutRequestId: stk.CheckoutRequestID,
      });
      return NextResponse.json(ACK);
    }

    const receipt = stk.CallbackMetadata?.Item.find(
      (item) => item.Name === "MpesaReceiptNumber"
    )?.Value;

    await recordPaymentResult(paymentId, {
      resultCode: stk.ResultCode,
      resultDesc: stk.ResultDesc ?? "",
      receipt: receipt == null ? null : String(receipt),
      checkoutRequestId: stk.CheckoutRequestID,
    });

    return NextResponse.json(ACK);
  } catch (error) {
    Sentry.captureException(error);
    console.error("M-Pesa callback error:", error);

    // Still acknowledge — a 5xx only makes Safaricom retry a broken request.
    return NextResponse.json(ACK);
  }
}
