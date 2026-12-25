import { eq } from "drizzle-orm";
import { db, withTransaction } from "@/lib/db";
import { payments } from "@/lib/db/schema";
import {
  isConclusiveResultCode,
  resultCodeToStatus,
  stkQuery,
} from "@/lib/mpesa/client";
import { fulfilPayment, type Payment } from "@/lib/mpesa/fulfil";
import * as Sentry from "@sentry/nextjs";

/** What Safaricom told us, from either the callback or an STK query. */
export interface PaymentResult {
  resultCode: number;
  resultDesc: string;
  /** Only the callback carries this; an STK query does not return it. */
  receipt?: string | null;
  checkoutRequestId?: string;
}

/**
 * Write down Safaricom's answer, then deliver the purchase.
 *
 * The callback, the status poll, and the sweep all come through here, in any
 * order and possibly at once. The row lock and these rules make that safe:
 *
 *  - `success` is final. A later answer can only fill in a missing receipt
 *    number, which is how a payment settled by query gets its receipt when the
 *    callback turns up late.
 *  - `failed` and `cancelled` can still become `success`. Money that arrives
 *    after we gave up on it is still money we owe something for.
 *  - Recording comes first and commits on its own, so a delivery problem can
 *    never lose the fact that the customer paid.
 */
export async function recordPaymentResult(
  paymentId: string,
  result: PaymentResult
): Promise<Payment | null> {
  const status = resultCodeToStatus(result.resultCode);

  const recorded = await withTransaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(payments)
      .where(eq(payments.id, paymentId))
      .for("update");

    if (!row) return null;

    if (row.status === "success") {
      if (status !== "success" || !result.receipt || row.mpesaReceiptNumber) {
        return row;
      }
      const [withReceipt] = await tx
        .update(payments)
        .set({ mpesaReceiptNumber: result.receipt })
        .where(eq(payments.id, row.id))
        .returning();
      return withReceipt;
    }

    // Already failed or cancelled, and this is not a payment: nothing new.
    if (row.status !== "pending" && status !== "success") return row;

    const [updated] = await tx
      .update(payments)
      .set({
        status,
        resultCode: result.resultCode,
        resultDesc: result.resultDesc,
        mpesaReceiptNumber: result.receipt ?? row.mpesaReceiptNumber,
        checkoutRequestId: row.checkoutRequestId ?? result.checkoutRequestId,
        completedAt: new Date(),
      })
      .where(eq(payments.id, row.id))
      .returning();
    return updated;
  });

  return recorded && deliverIfOwed(recorded);
}

/**
 * Deliver a paid-for purchase that has not been delivered yet. A failure is
 * reported and swallowed: the row stays `success` without `fulfilledAt`, so the
 * next poll or sweep retries it.
 */
async function deliverIfOwed(payment: Payment): Promise<Payment> {
  if (payment.status !== "success" || payment.fulfilledAt) return payment;

  try {
    await fulfilPayment(payment.id);
  } catch (error) {
    console.error(`Payment ${payment.id} is paid but not delivered:`, error);
    Sentry.captureException(error, { extra: { paymentId: payment.id } });
    return payment;
  }

  const [current] = await db
    .select()
    .from(payments)
    .where(eq(payments.id, payment.id))
    .limit(1);
  return current ?? payment;
}

/**
 * Move a payment forward without waiting for a callback.
 *
 * The callback is not guaranteed to arrive, so the status endpoint (while the
 * browser polls) and the reconciliation sweep both ask Safaricom directly. Also
 * retries delivery for a payment that was recorded but not delivered.
 */
export async function settlePayment(payment: Payment): Promise<Payment> {
  if (payment.status !== "pending") return deliverIfOwed(payment);

  // The push was never confirmed as sent, so there is nothing to ask about.
  // A callback can still settle it.
  if (!payment.checkoutRequestId) return payment;

  let result: PaymentResult;

  try {
    result = await stkQuery(payment.checkoutRequestId);
  } catch (error) {
    // Daraja errors while the prompt is still on screen ("transaction is being
    // processed"). Leave it pending and try again on the next poll.
    console.warn("STK query not conclusive yet:", error);
    return payment;
  }

  // Calling a live prompt "failed" would tell a customer who is typing their
  // PIN that it didn't work, so act only on codes known to be final.
  if (!isConclusiveResultCode(result.resultCode)) return payment;

  return (await recordPaymentResult(payment.id, result)) ?? payment;
}
