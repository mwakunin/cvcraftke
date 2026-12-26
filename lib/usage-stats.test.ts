import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  aiUsage,
  coverLetters,
  cvs,
  portfolioAnalytics,
  portfolios,
  users,
} from "@/lib/db/schema";
import { SAMPLE_CV } from "@/lib/sample-cv";
import type { TestDbModule } from "@/lib/test/db";
import { parseTimeRange } from "@/lib/time-buckets";

vi.mock("@/lib/db", async () =>
  (await import("@/lib/test/db")).createTestDb()
);

import * as dbModule from "@/lib/db";
import { getAiUsage, getPortfolioStats, getTotals } from "./usage-stats";

const { db, reset } = dbModule as unknown as TestDbModule;

const WEEK = parseTimeRange("7");
let portfolioId: string;

/** `atsScore: null` is a CV that was never scanned. */
const cv = (userId: string, atsScore: number | null) => ({
  userId,
  title: "CV",
  templateId: "classic-professional",
  personalInfo: SAMPLE_CV.personalInfo,
  atsScore,
});

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-25T12:00:00Z") });
  await reset();
  const now = new Date();
  await db.insert(users).values(
    ["owner", "other"].map((id) => ({
      id,
      name: id,
      email: `${id}@example.com`,
      emailVerified: true,
      createdAt: now,
      updatedAt: now,
    }))
  );
  const [saved] = await db.insert(cvs).values(cv("owner", 80)).returning();
  const [portfolio] = await db
    .insert(portfolios)
    .values({ userId: "owner", cvId: saved.id, subdomain: "wanjiru" })
    .returning();
  portfolioId = portfolio.id;
});

afterEach(() => {
  vi.useRealTimers();
});

describe("getTotals", () => {
  it("averages only scanned CVs, and only this user's", async () => {
    await db
      .insert(cvs)
      .values([cv("owner", 61), cv("owner", null), cv("other", 10)]);
    await db.insert(coverLetters).values({
      userId: "owner",
      jobTitle: "Accountant",
      companyName: "Acme",
      content: "Dear Ms Achieng",
    });

    expect(await getTotals("owner")).toEqual({
      cvs: 3,
      scanned: 2,
      averageAtsScore: 71,
      coverLetters: 1,
      aiRequests: 0,
    });
  });

  it("has no average when nothing was scanned", async () => {
    expect(await getTotals("nobody")).toMatchObject({
      cvs: 0,
      averageAtsScore: null,
    });
  });
});

describe("getAiUsage", () => {
  it("groups by the Kenyan day", async () => {
    const use = (userId: string, type: string, at: string) => ({
      userId,
      type,
      tokensUsed: 1,
      model: "m",
      createdAt: new Date(at),
    });
    await db.insert(aiUsage).values([
      // 23:59 on the 23rd and 00:00 on the 24th, in Nairobi.
      use("owner", "summary", "2026-12-23T20:59:00Z"),
      use("owner", "summary", "2026-12-23T21:00:00Z"),
      use("owner", "ats_scan", "2026-12-25T11:00:00Z"),
      use("owner", "summary", "2026-11-01T11:00:00Z"),
      use("other", "summary", "2026-12-25T11:00:00Z"),
    ]);

    const { buckets, byKind } = await getAiUsage("owner", WEEK);

    expect(buckets.map(({ key, count }) => [key, count])).toEqual([
      ["2026-12-19", 0],
      ["2026-12-20", 0],
      ["2026-12-21", 0],
      ["2026-12-22", 0],
      ["2026-12-23", 1],
      ["2026-12-24", 1],
      ["2026-12-25", 1],
    ]);
    expect(byKind).toEqual([
      { kind: "summary", count: 2 },
      { kind: "ats_scan", count: 1 },
    ]);
  });

  it("keeps every day it counted when midnight passes meanwhile", async () => {
    vi.setSystemTime("2026-12-25T20:59:59Z");
    await db.insert(aiUsage).values({
      userId: "owner",
      type: "summary",
      tokensUsed: 1,
      model: "m",
      createdAt: new Date("2026-12-19T09:00:00Z"),
    });

    const usage = getAiUsage("owner", WEEK);
    vi.setSystemTime("2026-12-25T21:00:01Z");

    expect((await usage).buckets[0]).toMatchObject({
      key: "2026-12-19",
      count: 1,
    });
  });
});

describe("getPortfolioStats", () => {
  it("keeps views, downloads, and messages apart", async () => {
    const event = (name: string, referrer?: string) => ({
      portfolioId,
      event: name,
      referrer,
      createdAt: new Date("2026-12-24T09:00:00Z"),
    });
    await db
      .insert(portfolioAnalytics)
      .values([
        event("view", "linkedin.com"),
        event("view", "linkedin.com"),
        event("view", "x.com"),
        event("view"),
        event("resume_download"),
        event("contact_form"),
      ]);

    const stats = await getPortfolioStats("owner", portfolioId, WEEK);

    expect(stats).toMatchObject({
      views: 4,
      downloads: 1,
      messages: 1,
      sources: [
        { site: "linkedin.com", count: 2 },
        { site: "x.com", count: 1 },
      ],
    });
    expect(stats?.buckets.find(({ count }) => count > 0)).toMatchObject({
      key: "2026-12-24",
      count: 4,
    });
  });

  it("tells someone else nothing", async () => {
    expect(await getPortfolioStats("other", portfolioId, WEEK)).toBeNull();
  });
});
