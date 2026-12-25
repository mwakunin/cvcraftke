// instrumentation.ts
import * as Sentry from "@sentry/nextjs";

export async function register() {
  // Validate the environment once, at server boot, so a misconfigured deploy
  // fails immediately and loudly rather than at the first request that happens
  // to need a missing variable. Server-only — lib/env.ts reads secrets.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("@/lib/env");
    await import("@/sentry.server.config");
  }

  if (process.env.NEXT_RUNTIME === "edge") {
    await import("@/sentry.edge.config");
  }
}

export const onRequestError = Sentry.captureRequestError;
