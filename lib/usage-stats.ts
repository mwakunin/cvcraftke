import { and, count, desc, eq, gte, isNotNull, sql } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import { db } from "@/lib/db";
import {
  aiUsage,
  coverLetters,
  cvs,
  portfolioAnalytics,
  portfolios,
} from "@/lib/db/schema";
import { fillBuckets, rangeStart, type TimeRange } from "@/lib/time-buckets";

/** The day, week, or month a row falls in, matching `fillBuckets`' keys. */
const bucketKey = (column: PgColumn, { unit }: TimeRange) =>
  // `unit` is one of three literals from TIME_RANGES, never user input.
  sql<string>`to_char(date_trunc(${sql.raw(`'${unit}'`)}, ${column} + interval '3 hours'), 'YYYY-MM-DD')`;

/** Totals since the account was opened. */
export async function getTotals(userId: string) {
  const [[cvTotals], [letters], [ai]] = await Promise.all([
    db
      .select({
        cvs: count(),
        scanned: count(cvs.atsScore),
        averageAtsScore: sql<number | null>`round(avg(${cvs.atsScore}))::int`,
      })
      .from(cvs)
      .where(eq(cvs.userId, userId)),
    db
      .select({ count: count() })
      .from(coverLetters)
      .where(eq(coverLetters.userId, userId)),
    db.select({ count: count() }).from(aiUsage).where(eq(aiUsage.userId, userId)),
  ]);

  return { ...cvTotals, coverLetters: letters.count, aiRequests: ai.count };
}

/** AI requests over a range, by period and by kind. */
export async function getAiUsage(userId: string, range: TimeRange) {
  // One moment for the query and the chart, or midnight can fall between them.
  const now = new Date();
  const key = bucketKey(aiUsage.createdAt, range);
  const mine = and(
    eq(aiUsage.userId, userId),
    gte(aiUsage.createdAt, rangeStart(range, now))
  );

  const [byPeriod, byKind] = await Promise.all([
    db.select({ key, count: count() }).from(aiUsage).where(mine).groupBy(key),
    db
      .select({ kind: aiUsage.type, count: count() })
      .from(aiUsage)
      .where(mine)
      .groupBy(aiUsage.type)
      .orderBy(desc(count())),
  ]);

  return { buckets: fillBuckets(byPeriod, range, now), byKind };
}

/** One portfolio's visits over a range, or null if it isn't this user's. */
export async function getPortfolioStats(
  userId: string,
  portfolioId: string,
  range: TimeRange
) {
  const [owned] = await db
    .select({ id: portfolios.id })
    .from(portfolios)
    .where(and(eq(portfolios.id, portfolioId), eq(portfolios.userId, userId)));
  if (!owned) return null;

  const now = new Date();
  const key = bucketKey(portfolioAnalytics.createdAt, range);
  const inRange = and(
    eq(portfolioAnalytics.portfolioId, portfolioId),
    gte(portfolioAnalytics.createdAt, rangeStart(range, now))
  );
  const isView = eq(portfolioAnalytics.event, "view");

  const [byPeriod, byEvent, sources] = await Promise.all([
    db
      .select({ key, count: count() })
      .from(portfolioAnalytics)
      .where(and(inRange, isView))
      .groupBy(key),
    db
      .select({ event: portfolioAnalytics.event, count: count() })
      .from(portfolioAnalytics)
      .where(inRange)
      .groupBy(portfolioAnalytics.event),
    db
      .select({ site: portfolioAnalytics.referrer, count: count() })
      .from(portfolioAnalytics)
      .where(and(inRange, isView, isNotNull(portfolioAnalytics.referrer)))
      .groupBy(portfolioAnalytics.referrer)
      .orderBy(desc(count()))
      .limit(5),
  ]);

  const total = (event: string) =>
    byEvent.find((row) => row.event === event)?.count ?? 0;

  return {
    views: total("view"),
    downloads: total("resume_download"),
    messages: total("contact_form"),
    buckets: fillBuckets(byPeriod, range, now),
    sources,
  };
}
