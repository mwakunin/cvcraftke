import { describe, expect, it } from "vitest";
import { fillBuckets, parseTimeRange, rangeStart } from "./time-buckets";

// 01:30 on Friday 25 December in Nairobi, still the 24th in UTC.
const NOW = new Date("2026-12-24T22:30:00Z");

describe("time buckets", () => {
  it("uses the Kenyan day, and fills quiet days with zero", () => {
    const week = parseTimeRange("7");
    expect(rangeStart(week, NOW).toISOString()).toBe("2026-12-18T21:00:00.000Z");

    const buckets = fillBuckets([{ key: "2026-12-25", count: 4 }], week, NOW);
    expect(buckets).toHaveLength(7);
    expect(buckets[0]).toEqual({ key: "2026-12-19", label: "19 Dec", count: 0 });
    expect(buckets[6]).toEqual({ key: "2026-12-25", label: "25 Dec", count: 4 });
  });

  it("groups longer ranges by week, from Monday, and by month", () => {
    const weeks = fillBuckets([], parseTimeRange("90"), NOW);
    expect(weeks.at(-1)?.key).toBe("2026-12-21");
    expect(weeks.every(({ key }) => new Date(key).getUTCDay() === 1)).toBe(true);

    const months = fillBuckets([], parseTimeRange("365"), NOW);
    expect(months[0].label).toBe("Dec 2025");
    expect(months.at(-1)?.label).toBe("Dec 2026");
    expect(months).toHaveLength(13);
  });

  it("falls back to 30 days for a range that isn't offered", () => {
    expect(parseTimeRange("9999999").days).toBe(30);
    expect(parseTimeRange(undefined).days).toBe(30);
  });
});
