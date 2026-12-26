import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import sharp from "sharp";
import { eq } from "drizzle-orm";
import { users } from "@/lib/db/schema";
import type { TestDbModule } from "@/lib/test/db";

vi.hoisted(() => {
  process.env.BETTER_AUTH_SECRET = "test-secret-test-secret-test-secret";
  process.env.BETTER_AUTH_URL = "http://localhost:3000";
  process.env.GOOGLE_CLIENT_ID = "test";
  process.env.GOOGLE_CLIENT_SECRET = "test";
});

vi.mock("@/lib/db", async () =>
  (await import("@/lib/test/db")).createTestDb()
);
vi.mock("@/lib/email/notifications", () => ({
  EmailNotifications: { sendVerification: vi.fn() },
}));
vi.mock("@/lib/storage", () => ({
  avatarFolder: (id: string) => `avatars/${id}/`,
  deleteFolder: vi.fn(),
  isStorageConfigured: () => true,
  uploadPublicObject: async () => "https://cdn.example.com/new.jpg",
}));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));

import * as dbModule from "@/lib/db";
import { auth } from "@/lib/auth/auth";
import { cookiesFrom, join } from "@/lib/test/auth";
import { POST as uploadPicture } from "./avatar/route";
import { PATCH as saveProfile } from "./profile/route";

const { db, reset } = dbModule as unknown as TestDbModule;

const DETAILS = {
  name: "Wanjirũ Kamau",
  phone: "0712345678",
  location: "Nyeri",
  bio: "",
  website: "",
};

const save = (cookie: string, body: string) =>
  saveProfile(
    new NextRequest("http://localhost:3000/api/user/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", cookie },
      body,
    })
  );

/** The cookies a browser holds once it has read a response. */
function after(cookie: string, response: Response): string {
  const jar = new Map(
    `${cookie}; ${cookiesFrom(response)}`
      .split("; ")
      .filter(Boolean)
      .map((pair) => [pair.slice(0, pair.indexOf("=")), pair])
  );
  return [...jar.values()].join("; ");
}

/** Who the next page sees as signed in. */
async function userOn(cookie: string) {
  const session = await auth.api.getSession({
    headers: new Headers({ cookie }),
  });
  return session?.user;
}

beforeEach(reset);

describe("saving a profile", () => {
  it("shows on the next page, and empty boxes are stored as nothing", async () => {
    const { id, cookie } = await join("wanjiru");

    const response = await save(cookie, JSON.stringify(DETAILS));

    expect(response.status).toBe(200);
    expect(await userOn(after(cookie, response))).toMatchObject({
      name: "Wanjirũ Kamau",
      phone: "0712345678",
      location: "Nyeri",
    });
    const [saved] = await db.select().from(users).where(eq(users.id, id));
    expect(saved).toMatchObject({ location: "Nyeri", bio: null, website: null });
  });

  it("clears a detail that was removed", async () => {
    const { cookie } = await join("wanjiru");
    const filled = after(cookie, await save(cookie, JSON.stringify(DETAILS)));
    expect((await userOn(filled))?.phone).toBe("0712345678");

    const cleared = after(
      filled,
      await save(filled, JSON.stringify({ ...DETAILS, phone: "" }))
    );

    expect((await userOn(cleared))?.phone).toBeNull();
  });

  it("says what is wrong, and changes nothing", async () => {
    const { id, cookie } = await join("wanjiru");

    const badPhone = await save(cookie, JSON.stringify({ ...DETAILS, phone: "12" }));
    expect(badPhone.status).toBe(400);
    expect((await badPhone.json()).error).toMatch(/phone/i);
    expect((await save(cookie, "not json")).status).toBe(400);
    expect((await save("", JSON.stringify(DETAILS))).status).toBe(401);

    const [saved] = await db.select().from(users).where(eq(users.id, id));
    expect(saved.name).toBe("wanjiru");
  });
});

it("shows a new picture on the next page", async () => {
  const { cookie } = await join("wanjiru");
  const form = new FormData();
  const png = await sharp({
    create: { width: 8, height: 8, channels: 3, background: "#1f3ed8" },
  })
    .png()
    .toBuffer();
  form.set("avatar", new File([new Uint8Array(png)], "me.png", { type: "image/png" }));

  const response = await uploadPicture(
    new NextRequest("http://localhost:3000/api/user/avatar", {
      method: "POST",
      headers: { cookie },
      body: form,
    })
  );

  expect(response.status).toBe(200);
  expect((await userOn(after(cookie, response)))?.image).toBe(
    "https://cdn.example.com/new.jpg"
  );
});
