// app/(legal)/refund/page.tsx
import type { Metadata } from "next";
import { PRODUCTS, formatKes } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Refund Policy",
  description:
    "How refunds work for CVCraft Kenya subscriptions and single-CV unlocks, including M-Pesa reversals.",
};

export default function RefundPolicyPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">Refund Policy</h1>
      <p className="text-sm text-muted-foreground">
        Last updated: 16 August 2026
      </p>

      <h2 className="text-xl font-semibold pt-4">Subscriptions</h2>
      <p>
        Premium (KES {formatKes(PRODUCTS.premium.amountKes)} per month) and
        Annual (KES {formatKes(PRODUCTS.annual.amountKes)} per year) are covered
        by a <strong>7-day money-back guarantee</strong>. If you are not
        satisfied, email us within 7 days of payment and we will refund you in
        full. You do not need to give a reason.
      </p>
      <p>
        After 7 days, a subscription runs to the end of its paid period and is
        not refunded. Subscriptions do not auto-renew, so you will never be
        charged again without starting a new payment yourself.
      </p>

      <h2 className="text-xl font-semibold pt-4">
        Single CV unlocks (KES {formatKes(PRODUCTS.single_cv.amountKes)})
      </h2>
      <p>
        An unlock is refundable within 7 days <strong>only if it has not been
        spent</strong>. Once you have applied an unlock to a CV — removing the
        watermark and enabling premium templates for it — the product has been
        delivered and cannot be refunded.
      </p>
      <p>
        Unlocks never expire and apply to one CV each. Duplicating an unlocked CV
        creates a new, locked CV; this is intended, not a fault.
      </p>

      <h2 className="text-xl font-semibold pt-4">How refunds are paid</h2>
      <p>
        Refunds are returned to the M-Pesa number that made the payment. We
        process them manually, normally within 3–5 business days of approving
        your request. Safaricom transaction charges are not refundable, as they
        are collected by Safaricom rather than by us.
      </p>

      <h2 className="text-xl font-semibold pt-4">
        Payments that failed or did not deliver
      </h2>
      <p>
        If M-Pesa debited you but your plan or unlock was not activated, this is
        not a refund matter — it is an error on our side. Contact us with your
        M-Pesa confirmation code and we will either activate what you paid for or
        return your money in full, whichever you prefer. The 7-day limit does not
        apply to these cases.
      </p>
      <p>
        Our system re-checks pending payments automatically, so most of these
        resolve on their own within a few minutes.
      </p>

      <h2 className="text-xl font-semibold pt-4">Requesting a refund</h2>
      <p>
        Email <strong>support@cvcraft.co.ke</strong> from the address on your
        account, including your M-Pesa confirmation code and what you paid for.
        We will reply within 2 business days.
      </p>
    </>
  );
}
