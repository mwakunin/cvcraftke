import { eq } from "drizzle-orm";
import { withTransaction } from "@/lib/db";
import { payments, users } from "@/lib/db/schema";
import { getProduct, isProductId } from "@/lib/plans";
import { activateSubscription, grantCvCredits } from "@/lib/subscription";
import { EmailNotifications } from "@/lib/email/notifications";
import * as Sentry from "@sentry/nextjs";

export type Payment = typeof payments.$inferSelect;

/**
 * Deliver what a confirmed payment bought, exactly once.
 *
 * Granting the purchase and stamping `fulfilledAt` commit together, under a
 * lock on the payment row. So:
 *  - two callers arriving at once (callback, poll, sweep) cannot both grant;
 *    the second waits, sees the stamp, and does nothing;
 *  - a failure part-way leaves the row `success` with no stamp, and the next
 *    poll or sweep tries again.
 *
 * Safe to call any number of times. Throws if delivery fails.
 */
export async function fulfilPayment(paymentId: string): Promise<void> {
  const delivered = await withTransaction(async (tx) => {
    const [payment] = await tx
      .select()
      .from(payments)
      .where(eq(payments.id, paymentId))
      .for("update");

    if (!payment || payment.status !== "success" || payment.fulfilledAt) {
      return null;
    }

    // The account was deleted after paying: there is no one to deliver to. The
    // payment record itself is kept.
    if (!payment.userId) return null;

    if (!isProductId(payment.planId)) {
      throw new Error(
        `Payment ${payment.id} has unknown product ${payment.planId}`
      );
    }

    // Lock the buyer as well: two *different* payments landing together would
    // otherwise both extend from the same end date, and one would be lost.
    const [user] = await tx
      .select({ id: users.id, email: users.email, name: users.name })
      .from(users)
      .where(eq(users.id, payment.userId))
      .for("update");

    if (!user) return null;

    const product = getProduct(payment.planId);
    let expiryLabel: string;

    // Exhaustive on `kind` — a new product type won't silently take the
    // subscription path.
    switch (product.kind) {
      case "subscription": {
        const endDate = await activateSubscription(tx, {
          userId: user.id,
          tier: product.tier,
          durationDays: product.durationDays,
          amountKes: payment.amount,
          mpesaReceiptNumber: payment.mpesaReceiptNumber,
        });
        expiryLabel = endDate.toLocaleDateString("en-KE", { dateStyle: "long" });
        break;
      }

      case "cv_unlock": {
        await grantCvCredits(tx, {
          userId: user.id,
          paymentId: payment.id,
          credits: product.credits,
        });
        expiryLabel = "Does not expire";
        break;
      }
    }

    await tx
      .update(payments)
      .set({ fulfilledAt: new Date() })
      .where(eq(payments.id, payment.id));

    return { payment, product, user, expiryLabel };
  });

  if (!delivered) return;

  const { payment, product, user, expiryLabel } = delivered;

  // Receipt email is best-effort, and sent only after the commit — the purchase
  // is already granted, so a mail outage must not undo it.
  try {
    await EmailNotifications.sendPaymentSuccess(user.email, {
      userName: user.name,
      plan: product.name,
      amount: payment.amount,
      transactionId:
        payment.mpesaReceiptNumber ?? payment.checkoutRequestId ?? payment.id,
      nextBillingDate: expiryLabel,
    });
  } catch (emailError) {
    console.error("Payment fulfilled but receipt email failed:", emailError);
    Sentry.captureException(emailError);
  }
}
