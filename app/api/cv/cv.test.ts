import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import {
  cvUnlocks,
  cvs,
  payments,
  subscriptions,
  templates,
  users,
} from "@/lib/db/schema";
import { SAMPLE_CV } from "@/lib/sample-cv";
import type { TestDbModule } from "@/lib/test/db";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  generateCVPDF: vi.fn(),
}));

vi.mock("@/lib/db", async () =>
  (await import("@/lib/test/db")).createTestDb()
);
vi.mock("@/lib/auth/auth", () => ({
  auth: { api: { getSession: mocks.getSession } },
}));
vi.mock("@/lib/pdf/generator", () => ({ generateCVPDF: mocks.generateCVPDF }));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));

import * as dbModule from "@/lib/db";
import {
  countUnspentCvCredits,
  getPlan,
  listUnlockedCvIds,
} from "@/lib/subscription";
import { POST as create } from "./route";
import { DELETE as remove, GET as read, PATCH as update } from "./[id]/route";
import { GET as download } from "./[id]/download/route";
import { POST as duplicate } from "./[id]/duplicate/route";
import { POST as unlock } from "./[id]/unlock/route";

const { db, reset } = dbModule as unknown as TestDbModule;

const FREE = "classic-professional";
const PREMIUM = "modern-minimal";
const DAY = 24 * 60 * 60 * 1000;

const signIn = (id: string) => mocks.getSession.mockResolvedValue({ user: { id } });
const req = (body?: unknown) =>
  new NextRequest("https://cvcraft.co.ke/api/cv", {
    method: "POST",
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

const createCv = (templateId: string) =>
  create(req({ ...SAMPLE_CV, templateId, accentColor: "#1d4ed8" }));

/** Create a CV that is expected to be allowed, and return its id. */
const makeCv = async (templateId: string) => {
  const response = await createCv(templateId);
  expect(response.status).toBe(201);
  return (await response.json()).data.id as string;
};

const buyUnlock = async () => {
  const [payment] = await db
    .insert(payments)
    .values({
      userId: "owner",
      planId: "single_cv",
      amount: 200,
      phone: "254708374149",
      checkoutRequestId: crypto.randomUUID(),
      status: "success",
    })
    .returning({ id: payments.id });
  await db.insert(cvUnlocks).values({ userId: "owner", paymentId: payment.id });
};

const subscribe = (endDate: Date) =>
  db.insert(subscriptions).values({
    userId: "owner",
    tier: "premium",
    status: "active",
    startDate: new Date(endDate.getTime() - 30 * DAY),
    endDate,
  });

const isWatermarked = async (id: string) => {
  mocks.generateCVPDF.mockClear();
  expect((await download(req(), ctx(id))).status).toBe(200);
  return Boolean(mocks.generateCVPDF.mock.calls[0][1].watermark);
};

const countCvs = async () => (await db.select({ id: cvs.id }).from(cvs)).length;

beforeEach(async () => {
  await reset();
  vi.clearAllMocks();
  mocks.generateCVPDF.mockResolvedValue(Buffer.from("%PDF"));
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
  await db.insert(templates).values(
    [FREE, PREMIUM].map((id) => ({
      id,
      name: id,
      description: id,
      category: "professional" as const,
      isPremium: id === PREMIUM,
    }))
  );
  signIn("owner");
});

describe("free plan", () => {
  it("allows the free template, with a watermark", async () => {
    expect(await isWatermarked(await makeCv(FREE))).toBe(true);
  });

  it("refuses premium and unknown templates, and saves nothing", async () => {
    expect((await createCv(PREMIUM)).status).toBe(403);
    expect((await createCv("no-such-template")).status).toBe(403);
    expect(await countCvs()).toBe(0);
  });

  it("can't move an existing CV onto a premium template", async () => {
    const id = await makeCv(FREE);
    const response = await update(req({ templateId: PREMIUM }), ctx(id));

    expect(response.status).toBe(403);
    const [cv] = await db.select().from(cvs).where(eq(cvs.id, id));
    expect(cv.templateId).toBe(FREE);
  });

  it("has no unlock to spend", async () => {
    const id = await makeCv(FREE);
    expect((await unlock(req(), ctx(id))).status).toBe(403);
    expect(await isWatermarked(id)).toBe(true);
  });
});

describe("single-CV unlock", () => {
  beforeEach(buyUnlock);

  it("pays for one premium CV, and only one", async () => {
    const id = await makeCv(PREMIUM);

    expect(await isWatermarked(id)).toBe(false);
    expect(await countUnspentCvCredits("owner")).toBe(0);
    expect((await createCv(PREMIUM)).status).toBe(403);
  });

  it("isn't spent on a free template", async () => {
    await makeCv(FREE);
    expect(await countUnspentCvCredits("owner")).toBe(1);
  });

  it("isn't given back when the CV is deleted", async () => {
    const id = await makeCv(PREMIUM);
    expect((await remove(req(), ctx(id))).status).toBe(200);

    expect(await countUnspentCvCredits("owner")).toBe(0);
    expect((await createCv(PREMIUM)).status).toBe(403);
  });

  it("doesn't cover a copy", async () => {
    const id = await makeCv(PREMIUM);
    expect((await duplicate(req(), ctx(id))).status).toBe(403);
    expect(await countCvs()).toBe(1);

    await buyUnlock();
    expect((await duplicate(req(), ctx(id))).status).toBe(201);
    expect(await countUnspentCvCredits("owner")).toBe(0);
  });

  it("leaves a copy of an unlocked free-template CV watermarked", async () => {
    const id = await makeCv(FREE);
    await unlock(req(), ctx(id));
    const copy = (await (await duplicate(req(), ctx(id))).json()).data.id;

    expect(await isWatermarked(id)).toBe(false);
    expect(await isWatermarked(copy)).toBe(true);
  });

  it("opens every template on the CV it was spent on, and no other", async () => {
    const unlocked = await makeCv(FREE);
    const locked = await makeCv(FREE);
    expect((await unlock(req(), ctx(unlocked))).status).toBe(200);

    const change = { templateId: PREMIUM };
    expect((await update(req(change), ctx(unlocked))).status).toBe(200);
    expect((await update(req(change), ctx(locked))).status).toBe(403);
  });

  it("is spent once when the same CV is unlocked twice", async () => {
    await buyUnlock();
    const id = await makeCv(FREE);
    await unlock(req(), ctx(id));
    await unlock(req(), ctx(id));

    expect(await countUnspentCvCredits("owner")).toBe(1);
  });

  it("marks the CV it was spent on in the list, for its owner only", async () => {
    await buyUnlock();
    await makeCv(FREE);
    const id = await makeCv(PREMIUM);

    expect(await listUnlockedCvIds("owner")).toEqual(new Set([id]));
    expect(await listUnlockedCvIds("other")).toEqual(new Set());
  });
});

describe("subscription", () => {
  it("covers every CV without using an unlock", async () => {
    await buyUnlock();
    await subscribe(new Date(Date.now() + DAY));

    expect(await isWatermarked(await makeCv(PREMIUM))).toBe(false);
    expect(await countUnspentCvCredits("owner")).toBe(1);
    expect((await getPlan("owner")).tier).toBe("premium");
  });

  it("brings the watermark back when it ends, except on an unlocked CV", async () => {
    await buyUnlock();
    const unlocked = await makeCv(PREMIUM);
    const other = await makeCv(FREE);
    await subscribe(new Date(Date.now() - DAY));

    expect(await getPlan("owner")).toEqual({ tier: "free", endDate: null });
    expect((await createCv(PREMIUM)).status).toBe(403);
    expect(await isWatermarked(other)).toBe(true);
    expect(await isWatermarked(unlocked)).toBe(false);
  });
});

describe("ownership", () => {
  it("hides a CV from everyone but its owner", async () => {
    const id = await makeCv(FREE);
    signIn("other");

    const attempts = [
      () => read(req(), ctx(id)),
      () => update(req({ title: "Mine now" }), ctx(id)),
      () => remove(req(), ctx(id)),
      () => download(req(), ctx(id)),
      () => duplicate(req(), ctx(id)),
      () => unlock(req(), ctx(id)),
    ];
    for (const attempt of attempts) {
      expect((await attempt()).status).toBe(404);
    }
    expect(await countCvs()).toBe(1);
  });

  it("refuses an edit to fields the form doesn't have", async () => {
    const id = await makeCv(FREE);

    for (const extra of [{ userId: "other" }, { atsScore: 100 }]) {
      const response = await update(req({ title: "New", ...extra }), ctx(id));
      expect(response.status).toBe(400);
    }
    const [cv] = await db.select().from(cvs).where(eq(cvs.id, id));
    expect(cv).toMatchObject({ title: "Sample CV", userId: "owner", atsScore: null });
  });
});
