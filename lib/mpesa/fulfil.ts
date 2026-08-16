// lib/mpesa/fulfil.ts
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { payments, users } from "@/lib/db/schema";
import { getProduct, isProductId } from "@/lib/plans";
import { activateSubscription, grantCvCredits } from "@/lib/subscription";
import { EmailNotifications } from "@/lib/email/notifications";
import * as Sentry from "@sentry/nextjs";

type Payment = typeof payments.$inferSelect;

/**
 * Deliver what a confirmed payment bought.
 *
 * Called from both the M-Pesa callback and the STK-query settlement path, which
 * must behave identically — a user whose callback was lost has to end up in
 * exactly the same state as one whose callback arrived.
 *
 * Callers are responsible for only invoking this once per payment (both guard
 * on the row still being `pending` before flipping it to `success`).
 */
export async function fulfilPayment(payment: Payment): Promise<void> {
  if (!isProductId(payment.planId)) {
    Sentry.captureException(
      new Error(`Payment ${payment.id} has unknown product ${payment.planId}`)
    );
    return;
  }

  const product = getProduct(payment.planId);
  let expiryLabel: string;

  // Exhaustive on `kind` — a new product type won't silently take the
  // subscription path.
  switch (product.kind) {
    case "subscription": {
      const endDate = await activateSubscription({
        userId: payment.userId,
        tier: product.tier,
        durationDays: product.durationDays,
        amountKes: payment.amount,
        mpesaReceiptNumber: payment.mpesaReceiptNumber,
      });
      expiryLabel = endDate.toLocaleDateString("en-KE", { dateStyle: "long" });
      break;
    }

    case "cv_unlock": {
      await grantCvCredits({
        userId: payment.userId,
        paymentId: payment.id,
        credits: product.credits,
      });
      expiryLabel = "Does not expire";
      break;
    }
  }

  // Receipt email is best-effort — the entitlement is already granted.
  try {
    const [user] = await db
      .select({ email: users.email, name: users.name })
      .from(users)
      .where(eq(users.id, payment.userId))
      .limit(1);

    if (user) {
      await EmailNotifications.sendPaymentSuccess(user.email, {
        userName: user.name,
        plan: product.name,
        amount: payment.amount,
        transactionId:
          payment.mpesaReceiptNumber ?? payment.checkoutRequestId,
        nextBillingDate: expiryLabel,
      });
    }
  } catch (emailError) {
    console.error("Payment fulfilled but receipt email failed:", emailError);
    Sentry.captureException(emailError);
  }
}
