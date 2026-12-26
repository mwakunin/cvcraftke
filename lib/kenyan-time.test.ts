import { describe, expect, it } from "vitest";
import { formatDay, formatSince, startOfDay } from "./kenyan-time";

// 01:30 on Friday 25 December in Nairobi, still the 24th in UTC.
const NOW = new Date("2026-12-24T22:30:00Z");

describe("Kenyan dates", () => {
  it("starts the day at midnight in Nairobi", () => {
    expect(startOfDay(NOW).toISOString()).toBe("2026-12-24T21:00:00.000Z");
  });

  it.each([
    ["2026-12-24T21:00:00Z", "today"],
    // Two and a half hours before NOW, but on the day before.
    ["2026-12-24T20:00:00Z", "yesterday"],
    ["2026-12-19T09:00:00Z", "6 days ago"],
    ["2026-12-18T09:00:00Z", "18 December"],
    ["2025-12-18T09:00:00Z", "18 December 2025"],
    // A server clock a little ahead of the database's.
    ["2026-12-24T22:30:05Z", "today"],
  ])("says when %s was", (date, label) => {
    expect(formatSince(new Date(date), NOW)).toBe(label);
  });

  it("can shorten the month", () => {
    const newYear = new Date("2026-12-31T21:30:00Z");
    expect(formatDay(newYear, { month: "short", now: NOW })).toBe("1 Jan 2027");
  });
});
