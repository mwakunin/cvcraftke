/**
 * Counts per day, week, or month, on Kenyan time.
 *
 * The database groups the rows and this fills in the empty periods: a chart of
 * only the busy days looks like steady traffic.
 */
export type BucketUnit = "day" | "week" | "month";

export const TIME_RANGES = [
  { days: 7, label: "Last 7 days", unit: "day" },
  { days: 30, label: "Last 30 days", unit: "day" },
  { days: 90, label: "Last 3 months", unit: "week" },
  { days: 365, label: "Last 12 months", unit: "month" },
] as const satisfies readonly {
  days: number;
  label: string;
  unit: BucketUnit;
}[];

export type TimeRange = (typeof TIME_RANGES)[number];

export function parseTimeRange(days: string | string[] | undefined): TimeRange {
  return (
    TIME_RANGES.find((range) => String(range.days) === days) ?? TIME_RANGES[1]
  );
}

// Kenya is UTC+3 all year. Shifting by that and then reading UTC fields gives
// the Kenyan calendar whatever time zone the server runs in.
const KENYA_OFFSET_MS = 3 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

function startOf(unit: BucketUnit, kenyan: Date): Date {
  const start = new Date(
    Date.UTC(
      kenyan.getUTCFullYear(),
      kenyan.getUTCMonth(),
      unit === "month" ? 1 : kenyan.getUTCDate()
    )
  );
  if (unit === "week") {
    // Weeks start on Monday, as in Postgres.
    start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
  }
  return start;
}

function next(unit: BucketUnit, start: Date): Date {
  const following = new Date(start);
  if (unit === "month") following.setUTCMonth(following.getUTCMonth() + 1);
  else following.setUTCDate(following.getUTCDate() + (unit === "week" ? 7 : 1));
  return following;
}

const kenyanNow = (now: Date) => new Date(now.getTime() + KENYA_OFFSET_MS);
const keyOf = (start: Date) => start.toISOString().slice(0, 10);

const firstBucket = ({ days, unit }: TimeRange, now: Date) =>
  startOf(unit, new Date(kenyanNow(now).getTime() - (days - 1) * DAY_MS));

/** When the range's first period began, for `createdAt >= …`. */
export function rangeStart(range: TimeRange, now = new Date()): Date {
  return new Date(firstBucket(range, now).getTime() - KENYA_OFFSET_MS);
}

export interface Bucket {
  /** First day of the period, `2026-12-25`. */
  key: string;
  label: string;
  count: number;
}

export function fillBuckets(
  rows: { key: string; count: number }[],
  range: TimeRange,
  now = new Date()
): Bucket[] {
  const counts = new Map(rows.map((row) => [row.key, row.count]));
  const end = kenyanNow(now);
  const buckets: Bucket[] = [];

  for (
    let start = firstBucket(range, now);
    start <= end;
    start = next(range.unit, start)
  ) {
    const key = keyOf(start);
    buckets.push({
      key,
      label: start.toLocaleDateString("en-GB", {
        timeZone: "UTC",
        month: "short",
        ...(range.unit === "month" ? { year: "numeric" } : { day: "numeric" }),
      }),
      count: counts.get(key) ?? 0,
    });
  }
  return buckets;
}
