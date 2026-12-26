// components/landing/FAQ.tsx
import { PRODUCTS } from "@/lib/plans";
import { SUPPORT_EMAIL } from "@/lib/support";

const QUESTIONS = [
  {
    question: "Can I do all of it on my phone?",
    answer:
      "Yes. You can write, edit, pay for, and download your CV on your phone. A laptop makes the longer typing easier.",
  },
  {
    question: "Will employers’ software read it?",
    answer:
      "Many employers use an applicant tracking system (ATS) to read CVs first. Every design is saved as real text with standard headings, and we test that all of it can be read back out of the PDF. We can’t promise how any one system will treat your CV.",
  },
  {
    question: "Will I be charged again?",
    answer: (
      <>
        No. A payment covers {PRODUCTS.premium.durationDays} days or a year, then
        runs out unless you pay again. If you change your mind within 7 days of
        paying for a subscription,{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`} className="text-primary underline">
          email us
        </a>{" "}
        for a full refund.
      </>
    ),
  },
  {
    question: "Will my name print correctly?",
    answer: "Yes. Letters like ĩ and ũ print correctly in every design.",
  },
  {
    question: "What happens to my details?",
    answer:
      "We never sell them. We share them only with the companies that run parts of the service, such as Safaricom for payments. You can delete your account and everything in it from Settings.",
  },
];

/** The browser's own `<details>`, so answers open before any script arrives. */
export function FAQ() {
  return (
    <section
      id="questions"
      className="page-width flex flex-col gap-5 pb-[clamp(60px,8vw,110px)]"
    >
      <h2 className="heading-section">Questions</h2>
      <div className="border-b">
        {QUESTIONS.map(({ question, answer }) => (
          <details key={question} className="group border-t">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-[19px] font-semibold [&::-webkit-details-marker]:hidden">
              {question}
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 18 18"
                className="shrink-0 stroke-foreground stroke-[2.2] group-open:rotate-45"
              >
                <path d="M9 1v16M1 9h16" />
              </svg>
            </summary>
            <p className="max-w-[64ch] pr-8 pb-5 text-muted-foreground">
              {answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
