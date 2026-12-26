import { expect } from "vitest";
import { eq } from "drizzle-orm";
import * as dbModule from "@/lib/db";
import { auth } from "@/lib/auth/auth";
import { users } from "@/lib/db/schema";
import type { TestDbModule } from "./db";

/**
 * Real accounts and sessions, for tests that go through Better Auth. The test
 * file must mock `@/lib/db` with createTestDb(), mock the emails, and set the
 * BETTER_AUTH_* and GOOGLE_* variables in vi.hoisted().
 */
const { db } = dbModule as unknown as TestDbModule;

export const PASSWORD = "Passw0rd!";

// The rate limit counts by address, so each request comes from a new one.
let visitor = 0;

/** A request to Better Auth's own endpoints. */
export const authPost = (path: string, body: object, cookie = "") =>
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

export const signUp = (name: string, extra = {}) =>
  authPost("/sign-up/email", {
    name,
    email: `${name}@example.com`,
    password: PASSWORD,
    ...extra,
  });

export const signIn = (name: string, password = PASSWORD) =>
  authPost("/sign-in/email", { email: `${name}@example.com`, password });

/** The cookies a response sets, as a browser would send them back. */
export const cookiesFrom = (response: Response) =>
  response.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");

/** A new, verified, signed-in user. */
export async function join(name: string) {
  expect((await signUp(name)).status).toBe(200);
  const [{ id }] = await db
    .update(users)
    .set({ emailVerified: true })
    .where(eq(users.email, `${name}@example.com`))
    .returning({ id: users.id });

  const response = await signIn(name);
  expect(response.status).toBe(200);
  return { id, cookie: cookiesFrom(response) };
}
