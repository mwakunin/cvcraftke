import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import {
  cvs,
  portfolioAnalytics,
  portfolios,
  subscriptions,
  users,
} from "@/lib/db/schema";
import { SAMPLE_CV } from "@/lib/sample-cv";
import type { TestDbModule } from "@/lib/test/db";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  sendContact: vi.fn(),
  denied: vi.fn(() => false),
}));

vi.mock("@/lib/db", async () =>
  (await import("@/lib/test/db")).createTestDb()
);
vi.mock("@/lib/auth/auth", () => ({
  auth: { api: { getSession: mocks.getSession } },
}));
vi.mock("@/lib/arcjet", () => ({
  publicAj: {
    withRule: () => ({ protect: async () => ({ isDenied: mocks.denied }) }),
  },
  contactFormRateLimiter: {},
  portfolioViewRateLimiter: {},
  resumeRateLimiter: {},
}));
vi.mock("@/lib/email/notifications", () => ({
  EmailNotifications: { sendContactFormNotification: mocks.sendContact },
}));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));

import * as dbModule from "@/lib/db";
import { POST as create } from "./route";
import { DELETE as remove, PATCH as update } from "./[id]/route";
import { POST as contact } from "./[id]/contact/route";
import { GET as resume } from "./[id]/resume/route";
import { POST as track } from "./[id]/track/route";

const { db, reset } = dbModule as unknown as TestDbModule;

const OWNER = "owner";
const OTHER = "other";
let cvId: string;
let otherCvId: string;

const signIn = (id: string | null) =>
  mocks.getSession.mockResolvedValue(id ? { user: { id } } : null);

const req = (body?: unknown, method = "POST") =>
  new NextRequest("https://cvcraft.co.ke/api/portfolio", {
    method,
    headers: { host: "cvcraft.co.ke" },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

const form = (changes = {}) => ({
  cvId,
  subdomain: "wanjiru",
  theme: "modern",
  primaryColor: "#3b82f6",
  fontFamily: "Inter",
  showContactForm: true,
  showSocialLinks: true,
  showResume: true,
  seoTitle: "",
  seoDescription: "",
  ...changes,
});

const addPortfolio = async (changes = {}) => {
  const [row] = await db
    .insert(portfolios)
    .values({
      userId: OWNER,
      cvId,
      subdomain: "wanjiru",
      isPublished: true,
      ...changes,
    })
    .returning();
  return row.id;
};
const getPortfolio = async (id: string) =>
  (await db.select().from(portfolios).where(eq(portfolios.id, id)))[0];
const events = () => db.select().from(portfolioAnalytics);

const lapse = () =>
  db
    .update(subscriptions)
    .set({ endDate: new Date(Date.now() - 1000) })
    .where(eq(subscriptions.userId, OWNER));

beforeEach(async () => {
  await reset();
  mocks.sendContact.mockReset().mockResolvedValue({ success: true });
  mocks.denied.mockReset().mockReturnValue(false);
  vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://cvcraft.co.ke");
  vi.spyOn(console, "error").mockImplementation(() => {});

  const now = new Date();
  await db.insert(users).values(
    [
      { id: OWNER, name: "Wanjirũ", email: "owner@example.com" },
      { id: OTHER, name: "Other", email: "other@example.com" },
    ].map((user) => ({
      ...user,
      emailVerified: true,
      createdAt: now,
      updatedAt: now,
    }))
  );
  await db.insert(subscriptions).values({
    userId: OWNER,
    tier: "premium",
    status: "active",
    endDate: new Date(Date.now() + 86_400_000),
  });
  const cv = {
    ...SAMPLE_CV,
    title: "Safaricom application",
    templateId: "classic-professional",
    accentColor: "#3b82f6",
  };
  const rows = await db
    .insert(cvs)
    .values([
      { ...cv, userId: OWNER },
      { ...cv, userId: OTHER },
    ])
    .returning({ id: cvs.id });
  [cvId, otherCvId] = rows.map((row) => row.id);
  signIn(OWNER);
});

describe("creating", () => {
  it("publishes, with empty search text stored as nothing", async () => {
    const response = await create(req(form({ subdomain: "Wanjiru" })));
    expect(response.status).toBe(201);

    const { data } = await response.json();
    expect(await getPortfolio(data.id)).toMatchObject({
      subdomain: "wanjiru",
      isPublished: true,
      seoTitle: null,
      views: 0,
    });
  });

  it("is for paying users, using their own CVs", async () => {
    expect((await create(req(form({ cvId: otherCvId })))).status).toBe(404);
    await lapse();
    expect((await create(req(form()))).status).toBe(403);
    signIn(null);
    expect((await create(req(form()))).status).toBe(401);
    expect(await db.select().from(portfolios)).toHaveLength(0);
  });

  it("refuses an address that is taken, reserved, or malformed", async () => {
    await addPortfolio({ userId: OTHER, cvId: otherCvId });
    const taken = await create(req(form({ subdomain: "WANJIRU" })));
    expect(taken.status).toBe(409);
    expect((await taken.json()).error).toMatch(/already taken/);

    for (const subdomain of ["admin", "mpesa", "a", "-abc", "a b c", "a.b.c"]) {
      expect((await create(req(form({ subdomain })))).status).toBe(400);
    }
  });
});

describe("editing", () => {
  it("changes only the owner's portfolio, and only fields on the form", async () => {
    const id = await addPortfolio();

    expect(
      (await update(req({ theme: "minimal" }, "PATCH"), ctx(id))).status
    ).toBe(200);
    for (const body of [{ views: 9999 }, { userId: OTHER }]) {
      expect((await update(req(body, "PATCH"), ctx(id))).status).toBe(400);
    }
    expect(
      (await update(req({ cvId: otherCvId }, "PATCH"), ctx(id))).status
    ).toBe(404);

    signIn(OTHER);
    expect(
      (await update(req({ theme: "creative" }, "PATCH"), ctx(id))).status
    ).toBe(404);
    expect((await remove(req(undefined, "DELETE"), ctx(id))).status).toBe(404);

    expect(await getPortfolio(id)).toMatchObject({
      theme: "minimal",
      views: 0,
      userId: OWNER,
      cvId,
    });
  });

  it("leaves alone what it wasn't sent", async () => {
    const id = await addPortfolio({ showResume: false, seoTitle: "Accountant" });
    expect(
      (await update(req({ theme: "minimal" }, "PATCH"), ctx(id))).status
    ).toBe(200);
    expect(await getPortfolio(id)).toMatchObject({
      theme: "minimal",
      showResume: false,
      seoTitle: "Accountant",
    });
  });

  it("doesn't claim to have saved one deleted a moment ago", async () => {
    const id = await addPortfolio();
    // The delete gets in after the route has found it, just before it saves.
    const realUpdate = db.update.bind(db);
    vi.spyOn(db, "update").mockImplementationOnce((table) => {
      void db.delete(portfolios).where(eq(portfolios.id, id)).execute();
      return realUpdate(table);
    });
    expect(
      (await update(req({ theme: "minimal" }, "PATCH"), ctx(id))).status
    ).toBe(404);
  });

  it("lets anyone unpublish, but needs a plan to publish", async () => {
    const id = await addPortfolio();
    await lapse();

    const set = (isPublished: boolean) =>
      update(req({ isPublished }, "PATCH"), ctx(id)).then((r) => r.status);

    expect(await set(false)).toBe(200);
    expect(await set(true)).toBe(403);
    expect((await getPortfolio(id)).isPublished).toBe(false);
  });
});

describe("visits", () => {
  it("counts the visit and the site it came from, and nothing about the visitor", async () => {
    const id = await addPortfolio();
    const before = await getPortfolio(id);

    await track(
      req({ referrer: "https://www.linkedin.com/in/someone?secret=1" }),
      ctx(id)
    );
    await track(req({ referrer: "https://cvcraft.co.ke/dashboard" }), ctx(id));
    await track(req({}), ctx(id));

    const after = await getPortfolio(id);
    expect(after.views).toBe(3);
    expect(after.updatedAt).toEqual(before.updatedAt);

    const rows = await events();
    expect(rows.map((row) => row.referrer)).toEqual([
      "linkedin.com",
      null,
      null,
    ]);
    for (const row of rows) {
      expect(row).toMatchObject({
        event: "view",
        ipAddress: null,
        userAgent: null,
        metadata: null,
      });
    }
  });

  it("ignores portfolios that are missing or not published", async () => {
    const id = await addPortfolio({ isPublished: false });
    expect((await track(req({}), ctx(id))).status).toBe(404);
    expect((await track(req({}), ctx("nope"))).status).toBe(404);
    expect(await events()).toHaveLength(0);
  });
});

describe("contact form", () => {
  const message = { name: "Amina", email: "amina@example.com", message: "Hi" };

  it("emails the owner and records only that it happened", async () => {
    const id = await addPortfolio();
    expect((await contact(req(message), ctx(id))).status).toBe(200);

    expect(mocks.sendContact).toHaveBeenCalledWith(
      "owner@example.com",
      expect.objectContaining({
        senderEmail: "amina@example.com",
        portfolioUrl: "https://cvcraft.co.ke/portfolio/wanjiru",
      })
    );
    expect(await events()).toMatchObject([
      { event: "contact_form", metadata: null },
    ]);
  });

  it("sends nothing when the form is off, the page is down, or the limit is hit", async () => {
    const off = await addPortfolio({ showContactForm: false });
    const down = await addPortfolio({ subdomain: "two", isPublished: false });
    const live = await addPortfolio({ subdomain: "three" });

    expect((await contact(req(message), ctx(off))).status).toBe(404);
    expect((await contact(req(message), ctx(down))).status).toBe(404);
    expect(
      (await contact(req({ ...message, email: "x" }), ctx(live))).status
    ).toBe(400);
    mocks.denied.mockReturnValue(true);
    expect((await contact(req(message), ctx(live))).status).toBe(429);
    expect(mocks.sendContact).not.toHaveBeenCalled();
  });

  it("says a message was sent when only the counting failed", async () => {
    const id = await addPortfolio();
    vi.spyOn(db, "insert").mockImplementationOnce(() => {
      throw new Error("The database is down");
    });
    expect((await contact(req(message), ctx(id))).status).toBe(200);
    expect(mocks.sendContact).toHaveBeenCalledOnce();
  });

  it("doesn't count a message that failed to send", async () => {
    const id = await addPortfolio();
    mocks.sendContact.mockRejectedValue(new Error("Resend is down"));
    expect((await contact(req(message), ctx(id))).status).toBe(500);
    expect(await events()).toHaveLength(0);
  });
});

describe("CV download", () => {
  it("serves the PDF under the person's name, not the CV's private title", async () => {
    const id = await addPortfolio();
    const response = await resume(req(undefined, "GET"), ctx(id));

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/pdf");
    const name = response.headers.get("content-disposition") ?? "";
    expect(name).toContain(encodeURIComponent("Wanjirũ Achieng CV"));
    expect(name).not.toContain("Safaricom");
    expect(
      Buffer.from(await response.arrayBuffer()).subarray(0, 5).toString()
    ).toBe("%PDF-");
    expect(await events()).toMatchObject([{ event: "resume_download" }]);
  });

  it("is refused when the owner hasn't offered it", async () => {
    const off = await addPortfolio({ showResume: false });
    const down = await addPortfolio({ subdomain: "two", isPublished: false });
    expect((await resume(req(undefined, "GET"), ctx(off))).status).toBe(404);
    expect((await resume(req(undefined, "GET"), ctx(down))).status).toBe(404);
  });
});
