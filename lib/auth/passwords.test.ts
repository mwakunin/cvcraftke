import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";
import { sessions, users, verifications } from "@/lib/db/schema";
import type { TestDbModule } from "@/lib/test/db";

const mocks = vi.hoisted(() => {
  process.env.BETTER_AUTH_SECRET = "test-secret-test-secret-test-secret";
  process.env.BETTER_AUTH_URL = "http://localhost:3000";
  process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
  process.env.GOOGLE_CLIENT_ID = "test";
  process.env.GOOGLE_CLIENT_SECRET = "test";
  return {
    sendVerification: vi.fn(),
    sendPasswordReset: vi.fn(),
    sendPasswordChanged: vi.fn(),
    toast: { success: vi.fn(), error: vi.fn() },
    denied: false,
  };
});

// The browser's side of signing in, talking to the real thing. It takes hold of
// `fetch` as it loads, so this comes before the imports.
vi.hoisted(() => {
  let visitor = 0;
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    const { auth } = await import("@/lib/auth/auth");
    const headers = new Headers(init.headers);
    // The rate limit counts by address.
    headers.set("x-forwarded-for", `10.1.0.${++visitor}`);
    return auth.handler(new Request(url, { ...init, headers }));
  });
});

vi.mock("@/lib/db", async () =>
  (await import("@/lib/test/db")).createTestDb()
);
vi.mock("@/lib/email/notifications", () => ({
  EmailNotifications: {
    sendVerification: mocks.sendVerification,
    sendPasswordReset: mocks.sendPasswordReset,
    sendPasswordChanged: mocks.sendPasswordChanged,
  },
}));
vi.mock("sonner", () => ({ toast: mocks.toast }));
vi.mock("@/lib/storage", () => ({ avatarFolder: vi.fn(), deleteFolder: vi.fn() }));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));
vi.mock("@/lib/arcjet", () => ({
  publicAj: {
    withRule: () => ({
      protect: async () => ({ isDenied: () => mocks.denied }),
    }),
  },
  passwordResetRateLimiter: {},
}));

import * as dbModule from "@/lib/db";
import { auth } from "@/lib/auth/auth";
import { signInWithEmail } from "@/lib/auth/client";
import { cookiesFrom, join, PASSWORD, signIn, signUp } from "@/lib/test/auth";
import { POST as forgotPassword } from "@/app/api/auth/forgot-password/route";
import { POST as resetPassword } from "@/app/api/auth/reset-password/route";
import { POST as changePassword } from "@/app/api/user/change-password/route";

const { db, reset } = dbModule as unknown as TestDbModule;

const NEW_PASSWORD = "N3w-passw0rd";

const request = (body: object, cookie = "") =>
  new NextRequest("http://localhost:3000/api", {
    method: "POST",
    headers: { cookie },
    body: JSON.stringify(body),
  });

const isSignedIn = async (cookie: string) =>
  Boolean(
    await auth.api.getSession({
      headers: new Headers({ cookie }),
    })
  );

/** Ask for a reset and return the token in the emailed link. */
async function askToReset(name: string): Promise<string> {
  const response = await forgotPassword(
    request({ email: `${name}@example.com` })
  );
  expect(response.status).toBe(200);
  const url = new URL(mocks.sendPasswordReset.mock.lastCall?.[2]);
  expect(url.searchParams.get("callbackURL")).toBe("/reset-password");
  return url.pathname.split("/").at(-1)!;
}

beforeEach(async () => {
  await reset();
  vi.clearAllMocks();
  mocks.denied = false;
});

describe("signing in", () => {
  it("needs a verified email address", async () => {
    await signUp("wanjiru");
    const [, , url] = mocks.sendVerification.mock.lastCall!;

    expect((await signIn("wanjiru")).status).toBe(403);
    expect(await db.select().from(sessions)).toEqual([]);

    await auth.handler(new Request(url));
    expect((await signIn("wanjiru")).status).toBe(200);
  });

  it("sends a new link to someone who hasn't used the first", async () => {
    await signUp("wanjiru");
    mocks.sendVerification.mockClear();
    const enter = (password: string) =>
      signInWithEmail("wanjiru@example.com", password);

    await enter("Wr0ng-passw0rd");
    expect(mocks.sendVerification).not.toHaveBeenCalled();

    expect(await enter(PASSWORD)).toMatchObject({ success: false });
    expect(mocks.toast.success.mock.lastCall?.[0]).toContain("new link");
    const [to, , url] = mocks.sendVerification.mock.lastCall!;
    expect(to).toBe("wanjiru@example.com");
    await auth.handler(new Request(url));
    expect((await signIn("wanjiru")).status).toBe(200);
  });

  it("says so when the new link can't be sent", async () => {
    await signUp("wanjiru");
    mocks.sendVerification.mockRejectedValueOnce(new Error("Resend is down"));

    await signInWithEmail("wanjiru@example.com", PASSWORD);

    expect(mocks.toast.success).not.toHaveBeenCalled();
    expect(mocks.toast.error).toHaveBeenCalledWith(
      expect.stringContaining("couldn't send")
    );
  });

  it("refuses a wrong password, and says no more about an unknown address", async () => {
    await join("wanjiru");

    const wrongPassword = await signIn("wanjiru", "Wr0ng-passw0rd");
    const unknownAddress = await signIn("nobody");

    expect(wrongPassword.status).toBe(401);
    expect(unknownAddress.status).toBe(401);
    expect(await wrongPassword.json()).toEqual(await unknownAddress.json());
  });
});

describe("a forgotten password", () => {
  it("is replaced through the emailed link, and signs every device out", async () => {
    const { cookie } = await join("wanjiru");
    const token = await askToReset("wanjiru");

    expect(
      (await resetPassword(request({ token, password: NEW_PASSWORD }))).status
    ).toBe(200);

    expect(await isSignedIn(cookie)).toBe(false);
    expect((await signIn("wanjiru", PASSWORD)).status).toBe(401);
    expect((await signIn("wanjiru", NEW_PASSWORD)).status).toBe(200);
  });

  it("can't be replaced twice with one link", async () => {
    await join("wanjiru");
    const token = await askToReset("wanjiru");
    await resetPassword(request({ token, password: NEW_PASSWORD }));

    const again = await resetPassword(
      request({ token, password: "An0ther-one!" })
    );

    expect(again.status).toBe(400);
    expect((await again.json()).message).toMatch(/link has expired/i);
    expect((await signIn("wanjiru", NEW_PASSWORD)).status).toBe(200);
  });

  it("can't be replaced after an hour, or with a made-up link", async () => {
    await join("wanjiru");
    const token = await askToReset("wanjiru");
    await db.update(verifications).set({ expiresAt: new Date(Date.now() - 1) });

    for (const attempt of [token, "made-up"]) {
      const response = await resetPassword(
        request({ token: attempt, password: NEW_PASSWORD })
      );
      expect(response.status).toBe(400);
    }
    expect((await signIn("wanjiru", PASSWORD)).status).toBe(200);
  });

  it("can't be replaced with a weak one, and the link still works after", async () => {
    await join("wanjiru");
    const token = await askToReset("wanjiru");

    const weak = await resetPassword(request({ token, password: "password" }));
    expect(weak.status).toBe(400);
    expect((await weak.json()).message).toMatch(/capital letter/);

    expect(
      (await resetPassword(request({ token, password: NEW_PASSWORD }))).status
    ).toBe(200);
  });

  it("gives the same answer for an address with no account", async () => {
    await join("wanjiru");
    const known = await forgotPassword(request({ email: "wanjiru@example.com" }));
    mocks.sendPasswordReset.mockClear();
    const unknown = await forgotPassword(request({ email: "nobody@example.com" }));

    expect(unknown.status).toBe(known.status);
    expect(await unknown.json()).toEqual(await known.json());
    expect(mocks.sendPasswordReset).not.toHaveBeenCalled();
  });

  it("can't be used to flood someone's inbox", async () => {
    await join("wanjiru");
    mocks.denied = true;

    const response = await forgotPassword(
      request({ email: "wanjiru@example.com" })
    );

    expect(response.status).toBe(429);
    expect(mocks.sendPasswordReset).not.toHaveBeenCalled();
  });
});

describe("changing a password", () => {
  const change = (cookie: string, body: object = {}) =>
    changePassword(
      request(
        {
          currentPassword: PASSWORD,
          newPassword: NEW_PASSWORD,
          confirmPassword: NEW_PASSWORD,
          ...body,
        },
        cookie
      )
    );

  it("keeps this device signed in and signs the others out", async () => {
    const { id, cookie } = await join("wanjiru");
    const elsewhere = cookiesFrom(await signIn("wanjiru"));

    const response = await change(cookie);

    expect(response.status).toBe(200);
    expect(await isSignedIn(cookiesFrom(response))).toBe(true);
    expect(await isSignedIn(elsewhere)).toBe(false);
    expect(
      await db.select().from(sessions).where(eq(sessions.userId, id))
    ).toHaveLength(1);
    expect(mocks.sendPasswordChanged).toHaveBeenCalledWith(
      "wanjiru@example.com",
      "wanjiru"
    );
    expect((await signIn("wanjiru", PASSWORD)).status).toBe(401);
    expect((await signIn("wanjiru", NEW_PASSWORD)).status).toBe(200);
  });

  it("needs a session and the current password", async () => {
    const { cookie } = await join("wanjiru");

    expect((await change("")).status).toBe(401);
    const wrong = await change(cookie, { currentPassword: "Wr0ng-passw0rd" });

    expect(wrong.status).toBe(400);
    expect((await wrong.json()).message).toBe("Current password is incorrect");
    expect(mocks.sendPasswordChanged).not.toHaveBeenCalled();
    expect(await isSignedIn(cookie)).toBe(true);
    expect((await signIn("wanjiru", PASSWORD)).status).toBe(200);
  });

  it("refuses a weak or mistyped new password", async () => {
    const { cookie } = await join("wanjiru");

    const weak = await change(cookie, {
      newPassword: "password",
      confirmPassword: "password",
    });
    const mistyped = await change(cookie, { confirmPassword: "N3w-passw0rf" });

    expect(weak.status).toBe(400);
    expect(mistyped.status).toBe(400);
    expect((await mistyped.json()).message).toBe("Passwords don't match");
    expect((await signIn("wanjiru", PASSWORD)).status).toBe(200);
  });

  it("still succeeds when the notice can't be emailed", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    mocks.sendPasswordChanged.mockRejectedValueOnce(new Error("Resend is down"));
    const { cookie } = await join("wanjiru");

    expect((await change(cookie)).status).toBe(200);
    expect(await db.select().from(users)).toHaveLength(1);
  });
});
