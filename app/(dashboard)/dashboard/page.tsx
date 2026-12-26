// app/(dashboard)/dashboard/page.tsx
import type { ReactNode } from "react";
import { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { CVsList, type ListedCv } from "@/components/cv/CVsList";
import { SampleSheet } from "@/components/start/SampleSheet";
import { StartHere } from "@/components/start/StartFields";
import { Button } from "@/components/ui/button";
import { lettersLeft, suggestionsLeft } from "@/lib/allowance";
import { auth } from "@/lib/auth/auth";
import { missingParts } from "@/lib/cv-progress";
import { db } from "@/lib/db";
import { coverLetters, cvs } from "@/lib/db/schema";
import { formatDay, formatSince } from "@/lib/kenyan-time";
import { FREE_TIER_LIMITS, PRODUCTS, formatKes } from "@/lib/plans";
import {
  type CurrentPlan,
  countUnspentCvCredits,
  getPlan,
  isPaidTier,
  listUnlockedCvIds,
} from "@/lib/subscription";
import { capitalise } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Your CVs",
};

const LETTERS_SHOWN = 3;

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const { user } = session;

  const [plan, rows, unlockedIds, letters] = await Promise.all([
    getPlan(user.id),
    db
      .select()
      .from(cvs)
      .where(eq(cvs.userId, user.id))
      .orderBy(desc(cvs.updatedAt)),
    listUnlockedCvIds(user.id),
    db
      .select({
        id: coverLetters.id,
        jobTitle: coverLetters.jobTitle,
        companyName: coverLetters.companyName,
        createdAt: coverLetters.createdAt,
      })
      .from(coverLetters)
      .where(eq(coverLetters.userId, user.id))
      .orderBy(desc(coverLetters.createdAt))
      // One more than fits, to know whether there are others.
      .limit(LETTERS_SHOWN + 1),
  ]);
  const isPaid = isPaidTier(plan.tier);

  const missing = rows.map((cv) => missingParts(cv));
  const items = rows.map((cv, index): ListedCv => {
    const unlocked = unlockedIds.has(cv.id);
    return {
      cv,
      edited: formatSince(cv.updatedAt),
      unlocked,
      watermarked: !isPaid && !unlocked,
      next: missing[index][0] ?? null,
    };
  });
  // The one they were last working on.
  const unfinished = missing.findIndex((parts) => parts.length > 0);

  return (
    <div className="flex flex-col gap-7">
      <div className="flex items-center justify-between gap-4">
        <h1 className="heading-page">Your CVs</h1>
        {rows.length > 0 && (
          <Button asChild className="min-h-12 px-5 text-lg font-bold">
            <Link href="/dashboard/cvs/new">New CV</Link>
          </Button>
        )}
      </div>

      {unfinished !== -1 && (
        <NextStep cv={rows[unfinished]} parts={missing[unfinished]} />
      )}

      {rows.length > 0 ? <CVsList items={items} /> : <FirstCv user={user} />}

      <div className="grid gap-x-16 gap-y-7 pt-3 laptop:grid-cols-2">
        <section className="flex flex-col gap-2.5">
          <div className="flex min-h-11 items-center justify-between gap-4">
            <h2 className="heading-block">Cover letters</h2>
            <TextLink href="/dashboard/cover-letters/new">Write one</TextLink>
          </div>
          {letters.length === 0 ? (
            <p className="border-t pt-3.5 text-muted-foreground">
              None yet. Say which job it’s for, and it’s written from your CV.
            </p>
          ) : (
            <ul className="border-b">
              {letters.slice(0, LETTERS_SHOWN).map((letter) => (
                <li key={letter.id} className="border-t">
                  <Link
                    href={`/dashboard/cover-letters/${letter.id}`}
                    className="group flex min-h-15 items-center justify-between gap-4 py-1.5"
                  >
                    <span className="min-w-0 wrap-anywhere">
                      <span className="block font-bold underline-offset-4 group-hover:underline">
                        {letter.jobTitle}
                      </span>
                      <span className="block text-[16px] text-muted-foreground">
                        {letter.companyName}
                      </span>
                    </span>
                    <span className="text-[16px] whitespace-nowrap text-muted-foreground">
                      {formatDay(letter.createdAt, { month: "short" })}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {letters.length > LETTERS_SHOWN && (
            <TextLink href="/dashboard/cover-letters">
              See all your letters
            </TextLink>
          )}
        </section>

        {isPaid ? <PaidPlan plan={plan} /> : <FreePlan userId={user.id} />}
      </div>
    </div>
  );
}

function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center font-bold text-primary underline underline-offset-4 hover:text-foreground"
    >
      {children}
    </Link>
  );
}

function NextStep({
  cv,
  parts: [next, ...others],
}: {
  cv: typeof cvs.$inferSelect;
  parts: ReturnType<typeof missingParts>;
}) {
  return (
    <section
      aria-label="Next step"
      className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3.5 rounded-lg bg-highlight px-5 py-[18px]"
    >
      <div className="flex-[1_1_260px]">
        <h2 className="text-[21px] leading-tight font-bold wrap-anywhere">
          {cv.title} needs {next.needs}
        </h2>
        <p>
          {others.length === 0
            ? "It’s the last part to fill in before you send it."
            : `After that, ${others.length} more ${others.length === 1 ? "part" : "parts"} to fill in.`}
        </p>
      </div>
      <Button asChild variant="ink">
        <Link href={`/dashboard/cvs/${cv.id}/edit?step=${next.step}`}>
          {next.action}
        </Link>
      </Button>
    </section>
  );
}

/** Nobody arrives here empty-handed: they gave a name to sign up. */
function FirstCv({ user }: { user: { name: string; email: string } }) {
  return (
    <section className="grid items-start gap-x-16 gap-y-5 laptop:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] laptop:grid-rows-[auto_1fr]">
      <div className="flex flex-col items-start gap-4 laptop:pt-6">
        <h2 className="heading-block">You’ve got the first line already</h2>
        <p className="max-w-[44ch]">
          Check your name and job, then fill in the rest a part at a time. You
          can save it half done and finish on another day.
        </p>
      </div>
      <div className="-mx-5 max-h-[330px] overflow-hidden px-5 laptop:row-span-2 laptop:max-h-[460px]">
        <SampleSheet
          fields={
            <StartHere
              next="/dashboard/cvs/new"
              person={{ name: user.name, email: user.email }}
            />
          }
        />
      </div>
      <Button asChild size="lg" className="w-full laptop:w-[260px]">
        <Link href="/dashboard/cvs/new">Start my CV</Link>
      </Button>
    </section>
  );
}

function PlanSection({
  title,
  link,
  children,
}: {
  title: string;
  link: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="heading-block flex min-h-11 items-center">{title}</h2>
      <div className="flex flex-col items-start gap-3 border-t pt-3.5">
        {children}
        <TextLink href="/dashboard/subscription">{link}</TextLink>
      </div>
    </section>
  );
}

async function FreePlan({ userId }: { userId: string }) {
  const [suggestions, letters, credits] = await Promise.all([
    suggestionsLeft(userId),
    lettersLeft(userId),
    countUnspentCvCredits(userId),
  ]);
  const { single_cv, premium } = PRODUCTS;

  return (
    <PlanSection title="Left on the free plan" link="See what you can buy">
      <p>
        {suggestions > 0 ? (
          <>
            <strong>
              {suggestions} AI {suggestions === 1 ? "suggestion" : "suggestions"}
            </strong>{" "}
            today
          </>
        ) : (
          `You’ve had today’s ${FREE_TIER_LIMITS.aiSuggestionsPerDay} AI suggestions, and get more tomorrow`
        )}
        {letters.count > 0 ? (
          <>
            {suggestions > 0 ? ", and " : ". You have "}
            <strong>
              {letters.count} cover {letters.count === 1 ? "letter" : "letters"}
            </strong>{" "}
            {suggestions > 0 ? "this week." : "left this week."}
          </>
        ) : (
          `. Your next cover letter is on ${formatDay(letters.next!)}.`
        )}
      </p>
      {credits > 0 && (
        <p>
          <strong>
            {credits} CV {credits === 1 ? "unlock" : "unlocks"}
          </strong>{" "}
          you’ve bought and not used. Open a CV to use {credits === 1 ? "it" : "one"}.
        </p>
      )}
      <p className="text-muted-foreground">
        KES&nbsp;{formatKes(single_cv.amountKes)} takes the watermark off one CV.
        KES&nbsp;{formatKes(premium.amountKes)} removes every limit for{" "}
        {premium.durationDays} days.
      </p>
    </PlanSection>
  );
}

function PaidPlan({ plan }: { plan: CurrentPlan }) {
  return (
    <PlanSection title="Your plan" link="Add more time">
      <p>
        <strong>{capitalise(plan.tier)}</strong>
        {plan.endDate ? ` until ${formatDay(plan.endDate)}.` : ", with no end date."}
      </p>
      <p className="text-muted-foreground">
        Every design, no watermark, a website from your CV, and as much help with
        the wording as you need.
      </p>
    </PlanSection>
  );
}
