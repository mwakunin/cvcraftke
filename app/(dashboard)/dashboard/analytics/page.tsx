// app/(dashboard)/dashboard/analytics/page.tsx
import { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { CountChart } from "@/components/analytics/CountChart";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { portfolios } from "@/lib/db/schema";
import { parseTimeRange, TIME_RANGES } from "@/lib/time-buckets";
import { getAiUsage, getPortfolioStats, getTotals } from "@/lib/usage-stats";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Analytics",
};

const AI_KINDS: Record<string, string> = {
  summary: "Summaries",
  experience: "Work experience",
  cover_letter: "Cover letters",
  ats_scan: "ATS scans",
};

interface AnalyticsPageProps {
  searchParams: Promise<{ days?: string | string[]; portfolio?: string }>;
}

export default async function AnalyticsPage({
  searchParams,
}: AnalyticsPageProps) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const userId = session.user.id;

  const query = await searchParams;
  const range = parseTimeRange(query.days);

  const sites = await db
    .select({ id: portfolios.id, subdomain: portfolios.subdomain })
    .from(portfolios)
    .where(eq(portfolios.userId, userId))
    .orderBy(desc(portfolios.createdAt));
  const site = sites.find(({ id }) => id === query.portfolio) ?? sites[0];

  const [totals, ai, visits] = await Promise.all([
    getTotals(userId),
    getAiUsage(userId, range),
    site ? getPortfolioStats(userId, site.id, range) : null,
  ]);

  const linkTo = (days: number, portfolio = site?.id) =>
    `/dashboard/analytics?days=${days}${portfolio ? `&portfolio=${portfolio}` : ""}`;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Analytics</h1>
        <p className="mt-2 text-muted-foreground">
          What you have made, and who has looked at it
        </p>
      </div>

      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="CVs" value={totals.cvs} />
        <Stat label="Cover letters" value={totals.coverLetters} />
        <Stat label="AI requests" value={totals.aiRequests} />
        <Stat
          label="Average ATS score"
          value={totals.averageAtsScore ?? "None yet"}
          hint={
            totals.scanned
              ? `From ${totals.scanned} scanned ${totals.scanned === 1 ? "CV" : "CVs"}, out of 100`
              : "Scan a CV from its page"
          }
        />
      </dl>

      <nav aria-label="Period" className="flex flex-wrap gap-2">
        {TIME_RANGES.map(({ days, label }) => (
          <Pill key={days} href={linkTo(days)} active={days === range.days}>
            {label}
          </Pill>
        ))}
      </nav>

      <Card>
        <CardHeader>
          <CardTitle>Portfolio visits</CardTitle>
          <CardDescription>
            {site
              ? "People who opened your portfolio site. Search engines and link previews aren't counted."
              : "Publish a portfolio to see how many people open it."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {!site || !visits ? (
            <Button asChild variant="outline">
              <Link href="/dashboard/portfolios">Portfolio sites</Link>
            </Button>
          ) : (
            <>
              {sites.length > 1 && (
                <nav aria-label="Portfolio" className="flex flex-wrap gap-2">
                  {sites.map(({ id, subdomain }) => (
                    <Pill
                      key={id}
                      href={linkTo(range.days, id)}
                      active={id === site.id}
                    >
                      {subdomain}
                    </Pill>
                  ))}
                </nav>
              )}
              <dl className="grid grid-cols-3 gap-4">
                <Figure label="Views" value={visits.views} />
                <Figure label="CV downloads" value={visits.downloads} />
                <Figure label="Messages" value={visits.messages} />
              </dl>
              <CountChart data={visits.buckets} noun="views" />
              <Breakdown
                title="Where they came from"
                empty="Nobody has arrived from another website in this period. Links opened from WhatsApp or email don't say where they came from."
                rows={visits.sources.map((source) => ({
                  label: source.site ?? "",
                  count: source.count,
                }))}
              />
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>AI requests</CardTitle>
          <CardDescription>
            Each time you asked for a rewrite, a cover letter, or a scan
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <CountChart data={ai.buckets} noun="requests" />
          {ai.byKind.length > 0 && (
            <Breakdown
              title="What for"
              rows={ai.byKind.map(({ kind, count }) => ({
                label: AI_KINDS[kind] ?? kind,
                count,
              }))}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: number | string;
  hint?: string;
}) {
  return (
    // One element deep: a <dl> only recognises its terms inside a single <div>.
    <Card className="p-6">
      <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-2 text-3xl font-bold">
        {typeof value === "number" ? (
          value.toLocaleString("en-KE")
        ) : (
          <span className="text-xl font-semibold">{value}</span>
        )}
      </dd>
      {hint && <dd className="mt-1 text-xs text-muted-foreground">{hint}</dd>}
    </Card>
  );
}

function Figure({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-2xl font-semibold">{value.toLocaleString("en-KE")}</dd>
    </div>
  );
}

function Pill({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "rounded-full border px-4 py-1.5 text-sm font-medium hover:border-primary",
        active && "border-primary bg-primary text-primary-foreground"
      )}
    >
      {children}
    </Link>
  );
}

function Breakdown({
  title,
  rows,
  empty,
}: {
  title: string;
  rows: { label: string; count: number }[];
  empty?: string;
}) {
  return (
    <div>
      <h3 className="mb-2 font-semibold">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <dl className="divide-y text-sm">
          {rows.map(({ label, count }) => (
            <div key={label} className="flex justify-between gap-4 py-2">
              <dt className="min-w-0 [overflow-wrap:anywhere]">{label}</dt>
              <dd className="font-medium tabular-nums">
                {count.toLocaleString("en-KE")}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
