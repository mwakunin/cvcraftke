import { beforeEach, describe, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";
import {
  accounts,
  coverLetters,
  cvs,
  cvUnlocks,
  payments,
  portfolioAnalytics,
  portfolios,
  sessions,
  subscriptions,
  users,
} from "@/lib/db/schema";
import { SAMPLE_CV } from "@/lib/sample-cv";
import type { TestDbModule } from "@/lib/test/db";

const mocks = vi.hoisted(() => {
  process.env.BETTER_AUTH_SECRET = "test-secret-test-secret-test-secret";
  process.env.BETTER_AUTH_URL = "http://localhost:3000";
  process.env.GOOGLE_CLIENT_ID = "test";
  process.env.GOOGLE_CLIENT_SECRET = "test";
  return { sendDeleteAccount: vi.fn(), deleteFolder: vi.fn() };
});

vi.mock("@/lib/db", async () =>
  (await import("@/lib/test/db")).createTestDb()
);
vi.mock("@/lib/email/notifications", () => ({
  EmailNotifications: {
    sendVerification: vi.fn(),
    sendDeleteAccount: mocks.sendDeleteAccount,
  },
}));
vi.mock("@/lib/storage", () => ({
  avatarFolder: (id: string) => `avatars/${id}/`,
  deleteFolder: mocks.deleteFolder,
}));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));

import * as dbModule from "@/lib/db";
import { auth } from "./auth";

const { db, reset } = dbModule as unknown as TestDbModule;

// The rate limit counts by address, so each request comes from a new one.
let visitor = 0;
const post = (path: string, body: object, cookie = "") =>
  auth.handler(
    new Request(`http://localhost:3000/api/auth${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": `10.0.0.${++visitor}`,
        origin: "http://localhost:3000",
        cookie,
      },
      body: JSON.stringify(body),
    })
  );

const password = "Passw0rd!";
const signUp = (name: string, extra = {}) =>
  post("/sign-up/email", {
    name,
    email: `${name}@example.com`,
    password,
    ...extra,
  });

/** A new, verified, signed-in user. */
async function join(name: string) {
  const email = `${name}@example.com`;
  expect((await signUp(name)).status).toBe(200);
  const [{ id }] = await db
    .update(users)
    .set({ emailVerified: true })
    .where(eq(users.email, email))
    .returning({ id: users.id });

  const response = await post("/sign-in/email", { email, password });
  expect(response.status).toBe(200);
  const cookie = response.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
  return { id, cookie };
}

/** Ask for deletion and return the token from the email. */
async function askToDelete(cookie: string): Promise<string> {
  expect((await post("/delete-user", {}, cookie)).status).toBe(200);
  return mocks.sendDeleteAccount.mock.lastCall?.[2];
}

beforeEach(async () => {
  await reset();
  vi.clearAllMocks();
});

describe("deleting an account", () => {
  it("needs the emailed link, then removes everything but the payment record", async () => {
    const { id: userId, cookie } = await join("wanjiru");
    const [cv] = await db
      .insert(cvs)
      .values({
        ...SAMPLE_CV,
        userId,
        title: "CV",
        templateId: "classic-professional",
      })
      .returning();
    const [payment] = await db
      .insert(payments)
      .values({
        userId,
        planId: "single_cv",
        amount: 200,
        phone: "254708374149",
        status: "success",
        mpesaReceiptNumber: "ABC123",
      })
      .returning();
    const [portfolio] = await db
      .insert(portfolios)
      .values({ userId, cvId: cv.id, subdomain: "wanjiru" })
      .returning();
    await db
      .insert(portfolioAnalytics)
      .values({ portfolioId: portfolio.id, event: "view" });
    await db.insert(cvUnlocks).values({ userId, cvId: cv.id, paymentId: payment.id });
    await db.insert(coverLetters).values({
      userId,
      cvId: cv.id,
      jobTitle: "Accountant",
      companyName: "Acme",
      content: "Dear Ms Achieng",
    });
    await db.insert(subscriptions).values({
      userId,
      tier: "premium",
      status: "active",
      startDate: new Date(),
      endDate: new Date(Date.now() + 1_000_000),
    });

    const token = await askToDelete(cookie);
    expect(await db.select().from(users)).toHaveLength(1);

    expect((await post("/delete-user", { token }, cookie)).status).toBe(200);

    for (const table of [
      users,
      accounts,
      sessions,
      cvs,
      coverLetters,
      portfolios,
      portfolioAnalytics,
      subscriptions,
      cvUnlocks,
    ]) {
      expect(await db.select().from(table)).toEqual([]);
    }
    expect(await db.select().from(payments)).toMatchObject([
      { userId: null, amount: 200, mpesaReceiptNumber: "ABC123" },
    ]);
    expect(mocks.deleteFolder).toHaveBeenCalledWith(`avatars/${userId}/`);
  });

  it("refuses a link meant for another account", async () => {
    const first = await join("wanjiru");
    const second = await join("otieno");
    const token = await askToDelete(first.cookie);

    expect((await post("/delete-user", { token }, second.cookie)).status).toBe(404);
    expect(await db.select().from(users)).toHaveLength(2);
  });

  it("still succeeds when the pictures can't be removed", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    mocks.deleteFolder.mockRejectedValueOnce(new Error("S3 is down"));
    const { cookie } = await join("wanjiru");
    const token = await askToDelete(cookie);

    expect((await post("/delete-user", { token }, cookie)).status).toBe(200);
    expect(await db.select().from(users)).toEqual([]);
  });
});

describe("signing up", () => {
  it("won't let anyone set their own account status", async () => {
    await signUp("wanjiru", { isBanned: true, isActive: false });
    await signUp("otieno", { banReason: "x", lastLoginAt: "2020-01-01" });

    for (const user of await db.select().from(users)) {
      expect(user).toMatchObject({
        isBanned: false,
        isActive: true,
        banReason: null,
        lastLoginAt: null,
      });
    }
    // The first is accepted with the defaults; the second is refused.
    expect(await db.select().from(users)).toHaveLength(1);
  });
});
