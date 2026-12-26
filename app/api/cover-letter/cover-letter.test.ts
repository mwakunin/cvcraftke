import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  aiUsage,
  coverLetters,
  cvs,
  subscriptions,
  users,
} from "@/lib/db/schema";
import { SAMPLE_CV } from "@/lib/sample-cv";
import type { TestDbModule } from "@/lib/test/db";
import { read, squash } from "@/lib/test/pdf";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  generateText: vi.fn(),
}));

vi.mock("@/lib/db", async () =>
  (await import("@/lib/test/db")).createTestDb()
);
vi.mock("@/lib/auth/auth", () => ({
  auth: { api: { getSession: mocks.getSession } },
}));
vi.mock("@/lib/arcjet", () => ({
  aj: {
    withRule: () => ({ protect: async () => ({ isDenied: () => false }) }),
  },
  aiRateLimiterPremium: {},
  coverLetterAttemptLimiter: {},
}));
vi.mock("@/lib/ai/bedrock", () => ({ generateText: mocks.generateText }));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));

import * as dbModule from "@/lib/db";
import { lettersLeft } from "@/lib/allowance";
import { POST as write } from "./route";
import { DELETE as remove, PATCH as update } from "./[id]/route";
import { GET as download } from "./[id]/download/route";

const { db, reset } = dbModule as unknown as TestDbModule;

const ANSWER = {
  text: "I would like this job.",
  inputTokens: 900,
  outputTokens: 100,
  modelId: "m",
};

let cvId: string;
let otherCvId: string;

const signIn = (id: string) =>
  mocks.getSession.mockResolvedValue({ user: { id, name: "Account Name" } });

const req = (body?: unknown) =>
  new NextRequest("https://cvcraft.co.ke/api/cover-letter", {
    method: "POST",
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

const form = (changes = {}) => ({
  cvId,
  jobTitle: "Accountant",
  companyName: "Acme Ltd",
  hiringManagerName: "",
  jobDescription: "",
  tone: "professional",
  includeContactInfo: true,
  ...changes,
});

const writeLetter = async (changes = {}) => {
  const response = await write(req(form(changes)));
  expect(response.status).toBe(201);
  return (await response.json()).data.id as string;
};

beforeEach(async () => {
  await reset();
  vi.clearAllMocks();
  mocks.generateText.mockResolvedValue(ANSWER);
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
  const saved = await db
    .insert(cvs)
    .values(
      ["owner", "other"].map((userId) => ({
        ...SAMPLE_CV,
        userId,
        title: "CV",
        templateId: "classic-professional",
      }))
    )
    .returning({ id: cvs.id });
  [cvId, otherCvId] = saved.map(({ id }) => id);
  signIn("owner");
});

describe("writing a letter", () => {
  it("uses the whole CV, and saves the letter and what it cost", async () => {
    await writeLetter();

    const [prompt] = mocks.generateText.mock.calls[0];
    for (const job of SAMPLE_CV.experience) {
      expect(prompt).toContain(job.company);
    }

    const [letter] = await db.select().from(coverLetters);
    expect(letter).toMatchObject({ userId: "owner", cvId, companyName: "Acme Ltd" });
    expect(letter.content).toContain("I would like this job.");
    expect(letter.content).toContain(SAMPLE_CV.personalInfo.email);
    expect(await db.select().from(aiUsage)).toMatchObject([
      { userId: "owner", type: "cover_letter", tokensUsed: 1000 },
    ]);
  });

  it("isn't told the job on the CV, which may only be one they want", async () => {
    await db.update(cvs).set({
      personalInfo: { ...SAMPLE_CV.personalInfo, headline: "Head of Supply" },
    });
    await writeLetter();
    expect(mocks.generateText.mock.calls[0][0]).not.toContain("Head of Supply");
  });

  it("leaves contact details off when asked", async () => {
    await writeLetter({ includeContactInfo: false });
    const [letter] = await db.select().from(coverLetters);
    expect(letter.content).not.toContain(SAMPLE_CV.personalInfo.email);
    expect(letter.content).toContain(SAMPLE_CV.personalInfo.fullName);
  });

  it("works without a CV, signed with the account's name", async () => {
    await writeLetter({ cvId: null });
    const [letter] = await db.select().from(coverLetters);
    expect(letter.content).toMatch(/Account Name$/);
    expect(mocks.generateText.mock.calls[0][0]).toContain("square brackets");
  });

  it("won't use someone else's CV", async () => {
    const response = await write(req(form({ cvId: otherCvId })));
    expect(response.status).toBe(404);
    expect(mocks.generateText).not.toHaveBeenCalled();
  });

  it("says which field is missing", async () => {
    const response = await write(req(form({ jobTitle: "  " })));
    expect(response.status).toBe(400);
    expect((await response.json()).error).toBe("Enter the job title");
  });
});

describe("the free plan's weekly letter", () => {
  it("is one, and deleting it doesn't buy another", async () => {
    const id = await writeLetter();
    await remove(req(), ctx(id));

    const response = await write(req(form()));
    expect(response.status).toBe(403);
    expect(mocks.generateText).toHaveBeenCalledOnce();

    // The dashboard says when the next one is.
    const { count, next } = await lettersLeft("owner");
    expect(count).toBe(0);
    const days = (next!.getTime() - Date.now()) / (24 * 60 * 60 * 1000);
    expect(days).toBeGreaterThan(6.9);
    expect(days).toBeLessThanOrEqual(7);
  });

  it("is still one when another is asked for while it is being written", async () => {
    let second: Response | undefined;
    mocks.generateText.mockImplementationOnce(async () => {
      second = await write(req(form()));
      return ANSWER;
    });
    const first = await write(req(form()));

    expect(second?.status).toBe(201);
    expect(first.status).toBe(403);
    expect(await db.select().from(coverLetters)).toHaveLength(1);
    expect(await db.select().from(aiUsage)).toHaveLength(1);
  });

  it("isn't used up by a failure", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    mocks.generateText.mockRejectedValueOnce(new Error("Bedrock is down"));
    expect((await write(req(form()))).status).toBe(500);
    await writeLetter();
  });

  it("comes round again after a week", async () => {
    await db.insert(aiUsage).values({
      userId: "owner",
      type: "cover_letter",
      tokensUsed: 1,
      model: "m",
      createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
    });
    await writeLetter();
  });

  it("doesn't apply to a paid plan", async () => {
    await db.insert(subscriptions).values({
      userId: "owner",
      tier: "premium",
      status: "active",
      startDate: new Date(),
      endDate: new Date(Date.now() + 1_000_000),
    });
    await writeLetter();
    await writeLetter();
  });
});

describe("a saved letter", () => {
  it("can be edited, and downloads as edited", async () => {
    const id = await writeLetter();
    const long = Array.from({ length: 40 }, (_, i) => `Paragraph ${i} for Wanjirũ, with some text.`);
    const response = await update(req({ content: long.join("\n\n") }), ctx(id));
    expect(response.status).toBe(200);

    const pdf = await download(req(), ctx(id));
    expect(pdf.headers.get("Content-Type")).toBe("application/pdf");
    const { pages, text } = await read(new Uint8Array(await pdf.arrayBuffer()));
    expect(pages.length).toBeGreaterThan(1);
    expect(text).toBe(squash(long.join("")));
  });

  it("only accepts new text", async () => {
    const id = await writeLetter();
    expect((await update(req({ content: " " }), ctx(id))).status).toBe(400);
    expect(
      (await update(req({ content: "Hi", userId: "other" }), ctx(id))).status
    ).toBe(400);
  });

  it("is out of reach for anyone else", async () => {
    const id = await writeLetter();
    signIn("other");
    expect((await update(req({ content: "Mine" }), ctx(id))).status).toBe(404);
    expect((await download(req(), ctx(id))).status).toBe(404);
    expect((await remove(req(), ctx(id))).status).toBe(404);
    expect(await db.select().from(coverLetters)).toHaveLength(1);
  });
});
