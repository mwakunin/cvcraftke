// app/(legal)/terms/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { PRODUCTS, formatKes } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The terms governing your use of CVCraft Kenya, including plans, payment, AI-generated content, and account rules.",
};

export default function TermsPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">Terms of Service</h1>
      <p className="text-sm text-muted-foreground">
        Last updated: 16 August 2026
      </p>

      <p>
        These terms govern your use of CVCraft Kenya. By creating an account you
        agree to them. They are governed by the laws of Kenya.
      </p>

      <h2 className="text-xl font-semibold pt-4">Your account</h2>
      <p>
        You must be at least 18, give accurate details, and keep your password
        to yourself. You are responsible for what happens under your account.
        Tell us promptly if you think it has been compromised.
      </p>

      <h2 className="text-xl font-semibold pt-4">Plans and payment</h2>
      <ul className="list-disc pl-6 space-y-1">
        <li>
          <strong>Free</strong> — one CV template, watermarked PDF downloads, and
          limited daily AI usage.
        </li>
        <li>
          <strong>Single CV — KES {formatKes(PRODUCTS.single_cv.amountKes)}</strong>{" "}
          — a one-off unlock for <em>one</em> CV: any template, no watermark. It
          does not expire and does not transfer to another CV or to a copy.
        </li>
        <li>
          <strong>Premium — KES {formatKes(PRODUCTS.premium.amountKes)}/month</strong>{" "}
          and <strong>Annual — KES {formatKes(PRODUCTS.annual.amountKes)}/year</strong>{" "}
          — all templates, unlimited AI, portfolio sites, and the ATS scanner for
          the paid period.
        </li>
      </ul>
      <p>
        Payment is by M-Pesa. <strong>Subscriptions do not auto-renew</strong> —
        access ends when the paid period ends unless you pay again. Paying before
        expiry extends your existing period rather than replacing it. Refunds are
        covered by our{" "}
        <Link href="/refund" className="underline">
          Refund Policy
        </Link>
        .
      </p>
      <p>
        We may change prices. Changes never affect a period you have already paid
        for.
      </p>

      <h2 className="text-xl font-semibold pt-4">Your content</h2>
      <p>
        Your CVs and portfolios remain <strong>yours</strong>. You grant us only
        the permission needed to store them, render your PDFs, and — when you ask
        for it — send text to our AI provider for enhancement. We do not use your
        CV content to train models.
      </p>
      <p>
        You must not upload content that is unlawful, infringes someone
        else&apos;s rights, or misrepresents someone&apos;s identity or
        qualifications.
      </p>

      <h2 className="text-xl font-semibold pt-4">AI-generated content</h2>
      <p>
        AI suggestions, generated cover letters, and ATS scores are{" "}
        <strong>assistance, not fact</strong>. AI output can be wrong or
        misleading. Check everything before you send it to an employer — you are
        responsible for what your application says. The ATS score is an estimate
        and carries no guarantee about how any specific employer&apos;s system
        will read your CV.
      </p>
      <p>
        <strong>We do not guarantee interviews or employment outcomes.</strong>
      </p>

      <h2 className="text-xl font-semibold pt-4">Acceptable use</h2>
      <p>
        Do not attempt to bypass plan limits or payment, scrape or resell the
        service, submit other people&apos;s data without their permission, or
        use the contact form on published portfolios to send spam. We rate-limit
        and monitor for abuse and may suspend accounts that break these rules.
      </p>

      <h2 className="text-xl font-semibold pt-4">Availability</h2>
      <p>
        We aim to keep the service running but do not promise uninterrupted
        availability. Parts of it depend on third parties — Safaricom, AWS, our
        database and email providers — whose outages are outside our control.
      </p>

      <h2 className="text-xl font-semibold pt-4">Liability</h2>
      <p>
        To the extent the law allows, our total liability to you is limited to
        what you paid us in the 12 months before the claim. We are not liable for
        lost job opportunities, lost income, or indirect losses.
      </p>

      <h2 className="text-xl font-semibold pt-4">Ending your account</h2>
      <p>
        Close your account at any time from your settings. We may suspend or
        close an account that breaches these terms; where that happens without
        fault on your part, we refund any unused paid period.
      </p>

      <h2 className="text-xl font-semibold pt-4">Changes</h2>
      <p>
        We may update these terms and will post the new date above. Continuing to
        use CVCraft after a change means you accept it.
      </p>
    </>
  );
}
