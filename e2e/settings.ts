import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parse } from "dotenv";

export const APP_URL = "http://localhost:3100";
export const STAND_INS_URL = "http://localhost:3101";

/**
 * `next dev` reads these files. Blank every setting in them, so that a real
 * database or API key on this machine can't find its way into a test.
 */
const onThisMachine = [
  ".env",
  ".env.local",
  ".env.development",
  ".env.development.local",
]
  .filter((file) => existsSync(file))
  .flatMap((file) => Object.keys(parse(readFileSync(file))));

export const appEnv: Record<string, string> = {
  ...Object.fromEntries(onThisMachine.map((name) => [name, ""])),
  NODE_ENV: "development",
  BROWSER_TESTS: "1", // read by next.config.ts
  NODE_OPTIONS: `--import ${pathToFileURL(resolve("e2e/use-stand-ins.mjs"))}`,
  STAND_INS_URL,
  NEXT_TELEMETRY_DISABLED: "1",

  NEXT_PUBLIC_APP_URL: APP_URL,
  BETTER_AUTH_URL: APP_URL,
  BETTER_AUTH_SECRET: "browser-test-secret-browser-test-secret",
  DATABASE_URL: "postgres://test:test@db.stand-in.invalid/test",
  RESEND_API_KEY: "stand-in",
  RESEND_FROM_EMAIL: "hello@example.com",
  GOOGLE_CLIENT_ID: "stand-in",
  GOOGLE_CLIENT_SECRET: "stand-in",
  AWS_ACCESS_KEY_ID: "stand-in",
  AWS_SECRET_ACCESS_KEY: "stand-in",
  // Arcjet lets requests through when it can't be reached, and this is the one
  // address it accepts that never can be.
  ARCJET_KEY: "stand-in",
  ARCJET_BASE_URL: "https://decide.arcjet.orb.local",
  // The browser sends to these itself, where the stand-ins can't catch it. They
  // may be set in the terminal rather than in a file.
  NEXT_PUBLIC_POSTHOG_KEY: "",
  NEXT_PUBLIC_SENTRY_DSN: "",
};
