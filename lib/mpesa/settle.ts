// lib/mpesa/settle.ts
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { payments } from "@/lib/db/schema";
import { resultCodeToStatus, stkQuery } from "@/lib/mpesa/client";
import { fulfilPayment } from "@/lib/mpesa/fulfil";

type Payment = typeof payments.$inferSelect;

/**
 * Settle a still-pending payment by asking Safaricom what happened.
 *
 * The callback is not guaranteed to arrive — the user may ignore the prompt, or
 * the delivery may simply be lost. Without this, those users pay and get
 * nothing. Shared by the status endpoint (which the client polls) and the
 * reconciliation sweep.
 *
 * Safe to call concurrently with the callback: both paths only act on a row
 * that is still `pending`, and both write the same terminal state.
 */
export async function settlePendingPayment(payment: Payment): Promise<Payment> {
  if (payment.status !== "pending") return payment;

  let resultCode: number;
  let resultDesc: string;

  try {
    const query = await stkQuery(payment.checkoutRequestId);
    resultCode = query.resultCode;
    resultDesc = query.resultDesc;
  } catch (error) {
    // Daraja errors while the prompt is still on screen ("transaction is being
    // processed"). Leave it pending and try again on the next poll.
    console.warn("STK query not conclusive yet:", error);
    return payment;
  }

  const status = resultCodeToStatus(resultCode);

  const [updated] = await db
    .update(payments)
    .set({ status, resultCode, resultDesc, completedAt: new Date() })
    .where(eq(payments.id, payment.id))
    .returning();

  if (status !== "success") return updated;

  await fulfilPayment(updated);

  return updated;
}
