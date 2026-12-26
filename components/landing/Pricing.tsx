// components/landing/Pricing.tsx
import { FREE_TIER_LIMITS, PRODUCTS, formatKes } from "@/lib/plans";
import { TEMPLATE_COUNT } from "@/lib/templates";

const { aiSuggestionsPerDay, coverLettersPerWeek } = FREE_TIER_LIMITS;
const { single_cv, premium, annual } = PRODUCTS;
const saving = premium.amountKes * 12 - annual.amountKes;

const PRICES = [
  {
    amount: 0,
    name: "Free, for as long as you like",
    gives: `One design, in any colour. The PDF has our watermark. You also get ${aiSuggestionsPerDay} AI suggestions a day and ${coverLettersPerWeek} cover letter a week.`,
  },
  {
    amount: single_cv.amountKes,
    name: "One CV, once",
    gives: `Any of the ${TEMPLATE_COUNT} designs and no watermark. Edit it and download it again with no time limit.`,
  },
  {
    amount: premium.amountKes,
    name: `${premium.durationDays} days of everything`,
    gives: `All ${TEMPLATE_COUNT} designs, no watermarks, no daily limit on AI or cover letters, an ATS check, and a website made from your CV.`,
  },
  {
    amount: annual.amountKes,
    name: "A year of everything",
    gives: `The same for ${annual.durationDays} days. That’s KES ${formatKes(saving)} less than paying each month.`,
  },
];

/** A price list, written the way prices are written in a shop. */
export function Pricing() {
  return (
    <section
      id="prices"
      className="page-width flex flex-col gap-7 py-[clamp(56px,8vw,104px)]"
    >
      <h2 className="heading-section">Pay for one CV, or for everything.</h2>
      <ul className="border-b-2 border-foreground">
        {PRICES.map(({ amount, name, gives }) => (
          <li
            key={name}
            className="grid gap-x-10 gap-y-1 border-t-2 border-foreground py-[22px] laptop:grid-cols-[190px_230px_minmax(0,1fr)] laptop:items-baseline"
          >
            <p className="text-[54px] leading-none font-bold tracking-[-0.03em] tabular-nums">
              <span aria-hidden>{formatKes(amount)}/-</span>
              <span className="sr-only">
                {amount ? `${formatKes(amount)} shillings` : "Free"}
              </span>
            </p>
            <h3 className="text-[22px] leading-tight font-bold">{name}</h3>
            <p className="max-w-[56ch] text-muted-foreground">{gives}</p>
          </li>
        ))}
      </ul>
      <p className="max-w-[62ch]">
        You pay by M-Pesa: enter your number, and a prompt comes up on that phone
        for your PIN. We never see the PIN. Nothing renews by itself.
      </p>
    </section>
  );
}
