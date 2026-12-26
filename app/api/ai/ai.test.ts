import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import {
  aiUsage,
  cvs,
  cvUnlocks,
  payments,
  subscriptions,
  users,
} from "@/lib/db/schema";
import { SAMPLE_CV } from "@/lib/sample-cv";
import type { TestDbModule } from "@/lib/test/db";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  generateText: vi.fn(),
  /** Which limit was asked, and what it answers. */
  protect: vi.fn(),
}));

vi.mock("@/lib/db", async () =>
  (await import("@/lib/test/db")).createTestDb()
);
vi.mock("@/lib/auth/auth", () => ({
  auth: { api: { getSession: mocks.getSession } },
}));
vi.mock("@/lib/arcjet", () => ({
  aj: { withRule: (rule: string) => ({ protect: () => mocks.protect(rule) }) },
  aiAttemptLimiter: "free",
  aiRateLimiterPremium: "paid",
  atsRateLimiter: "ats",
}));
vi.mock("@/lib/ai/bedrock", async (original) => ({
  ...(await original<typeof import("@/lib/ai/bedrock")>()),
  generateText: mocks.generateText,
}));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));

import * as dbModule from "@/lib/db";
import { POST as enhanceExperience } from "./enhance-experience/route";
import { POST as enhanceSummary } from "./enhance-summary/route";
import { POST as scan } from "../cv/[id]/ats/route";

const { db, reset } = dbModule as unknown as TestDbModule;

const signIn = (id: string) =>
  mocks.getSession.mockResolvedValue({ user: { id } });

const req = (body?: unknown) =>
  new NextRequest("https://cvcraft.co.ke/api", {
    method: "POST",
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });

const answer = (value: unknown) =>
  mocks.generateText.mockResolvedValue({
    text: typeof value === "string" ? value : JSON.stringify(value),
    inputTokens: 300,
    outputTokens: 200,
    modelId: "test-model",
  });

const promptSent = () => mocks.generateText.mock.lastCall?.[0] as string;

const subscribe = (userId: string) =>
  db.insert(subscriptions).values({
    userId,
    tier: "premium",
    status: "active",
    startDate: new Date(),
    endDate: new Date(Date.now() + 1_000_000),
  });

const use = (type: string, userId: string, createdAt = new Date()) =>
  db.insert(aiUsage).values({
    userId,
    type,
    createdAt,
    tokensUsed: 1,
    model: "test-model",
  });

beforeEach(async () => {
  await reset();
  vi.clearAllMocks();
  mocks.protect.mockResolvedValue({ isDenied: () => false });

  const now = new Date();
  await db.insert(users).values(
    ["wanjiru", "otieno"].map((id) => ({
      id,
      name: id,
      email: `${id}@example.com`,
      emailVerified: true,
      createdAt: now,
      updatedAt: now,
    }))
  );
  signIn("wanjiru");
});

describe.each([
  {
    name: "a summary",
    route: enhanceSummary,
    type: "summary",
    text: "summary",
    body: { summary: "Accountant with six years in retail.", role: "Accountant" },
    suggestions: { conservative: "a", dynamic: "b", balanced: "c" },
    max: 2_000,
  },
  {
    name: "a job description",
    route: enhanceExperience,
    type: "experience",
    text: "description",
    body: {
      description: "Closed the monthly books for 12 branches.",
      position: "Accountant",
      company: "Acme Ltd",
    },
    suggestions: { results: ["a"], responsibility: ["b"], balanced: ["c"] },
    max: 5_000,
  },
])("suggestions for $name", ({ route, type, text, body, suggestions, max }) => {
  it("returns three versions and records what they cost", async () => {
    answer(suggestions);

    const response = await route(req(body));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ success: true, data: suggestions });
    for (const value of Object.values(body)) {
      expect(promptSent()).toContain(value);
    }
    expect(await db.select().from(aiUsage)).toMatchObject([
      { userId: "wanjiru", type, tokensUsed: 500, model: "test-model" },
    ]);
  });

  it("needs a signed-in user", async () => {
    mocks.getSession.mockResolvedValue(null);

    expect((await route(req(body))).status).toBe(401);
    expect(mocks.generateText).not.toHaveBeenCalled();
  });

  it("refuses text that is too short or too long without using up a suggestion", async () => {
    const attempts = [
      { ...body, [text]: "" },
      { ...body, [text]: "Too short" },
      { ...body, [text]: "x".repeat(max + 1) },
      { ...body, [text]: { length: 50 } },
      undefined,
    ];

    for (const attempt of attempts) {
      const response = await route(req(attempt));
      expect(response.status).toBe(400);
      expect((await response.json()).error).toEqual(expect.any(String));
    }
    expect(mocks.protect).not.toHaveBeenCalled();
    expect(mocks.generateText).not.toHaveBeenCalled();
  });

  it("accepts the longest text allowed, with the rest left empty", async () => {
    answer(suggestions);
    expect((await route(req({ [text]: "x".repeat(max) }))).status).toBe(200);
    expect(promptSent()).not.toContain("undefined");
  });

  it("gives a free user three a day, of either kind", async () => {
    answer(suggestions);
    await use("summary", "wanjiru");
    await use("experience", "wanjiru");
    // None of these are theirs, a suggestion, or today's.
    await use("summary", "otieno");
    await use("cover_letter", "wanjiru");
    await use("summary", "wanjiru", new Date(Date.now() - 25 * 60 * 60 * 1000));

    expect((await route(req(body))).status).toBe(200);
    mocks.generateText.mockClear();

    const response = await route(req(body));
    expect(response.status).toBe(429);
    expect((await response.json()).error).toMatch(/free plan includes 3/);
    expect(mocks.generateText).not.toHaveBeenCalled();
  });

  it("gives out the last one once when two are asked for together", async () => {
    answer(suggestions);
    await use("summary", "wanjiru");
    await use("experience", "wanjiru");
    let second: Response | undefined;
    mocks.generateText.mockImplementationOnce(async () => {
      // Another request, answered while the first is still waiting.
      second = await route(req(body));
      return mocks.generateText();
    });

    const first = await route(req(body));

    expect(second?.status).toBe(200);
    expect(first.status).toBe(429);
    expect((await first.json()).error).toMatch(/free plan includes 3/);
    expect(await db.select().from(aiUsage)).toHaveLength(3);
  });

  it("limits a free user's attempts, since failed ones aren't counted", async () => {
    mocks.protect.mockResolvedValue({ isDenied: () => true });

    const response = await route(req(body));

    expect(mocks.protect).toHaveBeenCalledWith("free");
    expect(response.status).toBe(429);
    expect((await response.json()).error).toMatch(/Try again later/);
    expect(mocks.generateText).not.toHaveBeenCalled();
  });

  it("holds a subscriber only to the larger limit", async () => {
    await subscribe("wanjiru");
    for (let i = 0; i < 3; i++) await use(type, "wanjiru");
    answer(suggestions);

    expect((await route(req(body))).status).toBe(200);
    expect(mocks.protect).toHaveBeenCalledWith("paid");
  });

  it("fails cleanly when the model's answer can't be read", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    answer("Sorry, I can't help with that.");

    const response = await route(req(body));

    expect(response.status).toBe(500);
    expect((await response.json()).error).toMatch(/Try again/);
    expect(await db.select().from(aiUsage)).toEqual([]);
  });
});

describe("the ATS scanner", () => {
  const analysis = {
    overallScore: 72.4,
    categoryScores: { format: 18 },
    recommendations: ["Add dates to your degree"],
    strengths: ["Clear headings"],
  };
  let cvId: string;

  const run = (id = cvId) => scan(req(), { params: Promise.resolve({ id }) });
  const savedScore = async () => {
    const [cv] = await db.select().from(cvs).where(eq(cvs.id, cvId));
    return cv.atsScore;
  };

  beforeEach(async () => {
    const [cv] = await db
      .insert(cvs)
      .values({
        ...SAMPLE_CV,
        userId: "wanjiru",
        title: "CV",
        templateId: "classic-professional",
      })
      .returning();
    cvId = cv.id;
    answer(analysis);
  });

  it("scores the whole CV for a subscriber and saves the result", async () => {
    await subscribe("wanjiru");

    const response = await run();

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      overallScore: 72,
      recommendations: analysis.recommendations,
      strengths: analysis.strengths,
    });
    expect(promptSent()).toContain(SAMPLE_CV.personalInfo.fullName);
    expect(promptSent()).toContain(SAMPLE_CV.experience[0].company);
    expect(await savedScore()).toBe(72);
    expect(await db.select().from(aiUsage)).toMatchObject([
      { userId: "wanjiru", type: "ats_scan", tokensUsed: 500 },
    ]);
  });

  it("works on a CV bought on its own, and only on that one", async () => {
    const [payment] = await db
      .insert(payments)
      .values({
        userId: "wanjiru",
        planId: "single_cv",
        amount: 200,
        phone: "254708374149",
        status: "success",
      })
      .returning();
    await db
      .insert(cvUnlocks)
      .values({ userId: "wanjiru", cvId, paymentId: payment.id });
    const [other] = await db
      .insert(cvs)
      .values({
        ...SAMPLE_CV,
        userId: "wanjiru",
        title: "Another",
        templateId: "classic-professional",
      })
      .returning();

    expect((await run()).status).toBe(200);
    expect((await run(other.id)).status).toBe(403);
  });

  it("is refused on the free plan, before anything is spent", async () => {
    expect((await run()).status).toBe(403);
    expect(mocks.protect).not.toHaveBeenCalled();
    expect(mocks.generateText).not.toHaveBeenCalled();
  });

  it("can't be run on somebody else's CV", async () => {
    await subscribe("otieno");
    signIn("otieno");
    expect((await run()).status).toBe(404);

    mocks.getSession.mockResolvedValue(null);
    expect((await run()).status).toBe(401);
    expect(mocks.generateText).not.toHaveBeenCalled();
  });

  it("stops at its own limit", async () => {
    await subscribe("wanjiru");
    mocks.protect.mockResolvedValue({ isDenied: () => true });

    expect((await run()).status).toBe(429);
    expect(mocks.protect).toHaveBeenCalledWith("ats");
    expect(mocks.generateText).not.toHaveBeenCalled();
  });

  it("keeps a wild score within 0 to 100", async () => {
    await subscribe("wanjiru");
    for (const [given, saved] of [
      [140, 100],
      [-5, 0],
    ]) {
      answer({ ...analysis, overallScore: given });
      expect((await run()).status).toBe(200);
      expect(await savedScore()).toBe(saved);
    }
  });

  it("keeps the last score when the model's answer can't be used", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    await subscribe("wanjiru");
    await db.update(cvs).set({ atsScore: 64 }).where(eq(cvs.id, cvId));

    for (const bad of ["No JSON here", { ...analysis, overallScore: "high" }]) {
      answer(bad);
      expect((await run()).status).toBe(500);
    }
    expect(await savedScore()).toBe(64);
  });
});
