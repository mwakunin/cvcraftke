// app/(legal)/privacy/page.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What data CVCraft Kenya collects, why, who it is shared with, and your rights under the Data Protection Act, 2019.",
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <h1 className="heading-page">Privacy Policy</h1>
      <p className="text-sm text-muted-foreground">
        Last updated: 25 December 2026
      </p>

      <p>
        CVCraft Kenya helps you build CVs, cover letters, and portfolio sites.
        Doing that means handling personal data — often the most sensitive parts
        of your working life. This page sets out exactly what we hold and why.
        It is written to comply with Kenya&apos;s Data Protection Act, 2019.
      </p>

      <h2 className="heading-block pt-5">What we collect</h2>
      <ul className="list-disc pl-6 space-y-1">
        <li>
          <strong>Account details</strong> — name, email address, and a hashed
          password. If you sign in with Google we receive your name, email, and
          profile picture.
        </li>
        <li>
          <strong>CV content</strong> — everything you enter: employment history,
          education, skills, certifications, projects, and contact details.
        </li>
        <li>
          <strong>Payment details</strong> — the M-Pesa number used, the amount,
          and Safaricom&apos;s confirmation code. <strong>We never see or store
          your M-Pesa PIN.</strong>
        </li>
        <li>
          <strong>Usage data</strong> — pages visited and features used, plus
          error reports when something breaks.
        </li>
        <li>
          <strong>Portfolio visits</strong> — if you publish a portfolio, we
          count its views, CV downloads, and messages, and note which website a
          visitor came from. We don&apos;t store visitors&apos; IP addresses or
          browser details. Messages sent through your contact form are emailed
          to you and not kept by us.
        </li>
      </ul>

      <h2 className="heading-block pt-5">Why we hold it</h2>
      <p>
        To provide the service you asked for: storing your CVs, generating PDFs,
        running AI enhancements, taking payment, and telling you about your
        account. We also use aggregate usage data to work out which features are
        worth improving.
      </p>
      <p>
        <strong>We do not sell your data, and we do not send marketing on behalf
        of third parties.</strong>
      </p>

      <h2 className="heading-block pt-5">Who else processes it</h2>
      <ul className="list-disc pl-6 space-y-1">
        <li><strong>Neon</strong> — database hosting.</li>
        <li>
          <strong>Amazon Web Services (Bedrock)</strong> — AI text generation.
          CV content you choose to enhance is sent for processing.
        </li>
        <li><strong>Safaricom (M-Pesa Daraja)</strong> — payment processing.</li>
        <li><strong>Resend</strong> — transactional email.</li>
        <li><strong>PostHog</strong> — product analytics.</li>
        <li><strong>Sentry</strong> — error reporting.</li>
        <li><strong>Arcjet</strong> — abuse and rate-limit protection.</li>
      </ul>
      <p>
        Some of these process data outside Kenya. We rely on their contractual
        data-protection commitments for those transfers.
      </p>

      <h2 className="heading-block pt-5">Published portfolios</h2>
      <p>
        A portfolio you publish is <strong>public by design</strong> — anyone
        with the link can read it, and search engines may list it. The page
        itself leaves out your email address and phone number, but if you offer
        your CV as a download, whatever contact details are on that CV go with
        it. You can unpublish a portfolio at any time from your dashboard.
      </p>

      <h2 className="heading-block pt-5">How long we keep it</h2>
      <p>
        Account and CV data is kept while your account is open. You can delete
        your account yourself, from Settings. Your CVs, cover letters, and
        portfolios are removed straight away, and drop out of our database
        backups within 30 days. Your profile picture is removed at the same
        time; if that fails, we are told and remove it by hand. Payment records
        are kept for seven years, as tax law requires, but are no longer linked
        to an account.
      </p>

      <h2 className="heading-block pt-5">Your rights</h2>
      <p>
        Under the Data Protection Act, 2019 you may request a copy of your data,
        correct it, delete it, object to how it is processed, or withdraw
        consent. Email <strong>support@cvcraft.co.ke</strong> and we will respond
        within 30 days. You may also complain to the Office of the Data
        Protection Commissioner (odpc.go.ke).
      </p>

      <h2 className="heading-block pt-5">Security</h2>
      <p>
        Passwords are hashed, never stored in readable form. Traffic is encrypted
        in transit. Access to production data is limited to those who need it. No
        system is perfectly secure, so please use a strong, unique password.
      </p>

      <h2 className="heading-block pt-5">Cookies</h2>
      <p>
        We use cookies to keep you signed in and to measure usage. There is no
        third-party advertising on CVCraft. Blocking cookies will stop sign-in
        from working.
      </p>
      <p>
        The name and job you type before you have an account stay in your own
        browser. They are removed once they are on a CV, or when you sign out,
        and we stop using them a week after you sign up.
      </p>
    </>
  );
}
