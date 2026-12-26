import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";
import { APP_URL, appEnv, STAND_INS_URL } from "./e2e/settings";

/**
 * The real app in a real browser, with stand-ins for the services around it.
 * See e2e/settings.ts for how it is kept away from real ones.
 */
export default defineConfig({
  testDir: "e2e",
  // `next dev` builds each page the first time it is opened, which takes a
  // while on a slow disk.
  timeout: 600_000,
  expect: { timeout: 120_000 },
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    baseURL: APP_URL,
    // Without these, a click or a page load that is stuck uses up the whole
    // test's time, and the report can't say which one it was.
    actionTimeout: 120_000,
    navigationTimeout: 120_000,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    launchOptions: {
      // An installed Chrome or Chromium. Without one, Playwright looks for its
      // own, which `pnpm exec playwright install chromium` downloads.
      executablePath: [
        "/usr/bin/google-chrome",
        "/usr/bin/chromium",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      ].find((path) => existsSync(path)),
    },
  },
  // Started in this order, each once the one before it answers. One that is
  // already running is never used: it might have been started on real settings.
  webServer: [
    {
      command: "pnpm exec tsx e2e/stand-ins.ts",
      url: `${STAND_INS_URL}/inbox`,
    },
    {
      command: `pnpm exec tsx lib/db/seed.ts && pnpm exec next dev --hostname localhost --port ${new URL(APP_URL).port}`,
      // Better Auth's health check. It is the slowest route to build, so once it
      // answers the tests can use ordinary timeouts.
      url: `${APP_URL}/api/auth/ok`,
      env: appEnv,
      timeout: 600_000,
    },
  ],
});
