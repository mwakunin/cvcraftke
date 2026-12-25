import { readFileSync } from "node:fs";
import { parse } from "dotenv";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

/** .env.example as someone would first fill it in: required settings only. */
const REQUIRED = {
  DATABASE_URL: "postgres://user:pass@localhost:5432/db",
  BETTER_AUTH_SECRET: "x".repeat(32),
  BETTER_AUTH_URL: "http://localhost:3000",
  GOOGLE_CLIENT_ID: "id",
  GOOGLE_CLIENT_SECRET: "secret",
  AWS_ACCESS_KEY_ID: "id",
  AWS_SECRET_ACCESS_KEY: "secret",
  ARCJET_KEY: "key",
  RESEND_API_KEY: "key",
  RESEND_FROM_EMAIL: "hello@example.com",
};

beforeEach(() => {
  vi.resetModules();
  const example = parse(readFileSync(".env.example"));
  for (const [name, value] of Object.entries({ ...example, ...REQUIRED })) {
    vi.stubEnv(name, value);
  }
});
afterEach(() => vi.unstubAllEnvs());

it("starts with the optional settings left blank", async () => {
  const { env } = await import("./env");
  expect(env.S3_PUBLIC_URL).toBeUndefined();
  expect(env.MPESA_CALLBACK_SECRET).toBeUndefined();
});

it("refuses to start with a required setting left blank", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubEnv("ARCJET_KEY", "");
  await expect(import("./env")).rejects.toThrow("Invalid environment variables");
});
