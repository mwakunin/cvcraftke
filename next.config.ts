import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const nextConfig: NextConfig = {
  // The browser tests build into their own folder, so they can run beside
  // `pnpm dev`, and keep no cache, because stopping them would damage it.
  ...(process.env.BROWSER_TESTS && {
    distDir: ".next/browser-tests",
    experimental: { turbopackFileSystemCacheForDev: false },
  }),
  // The PDF renderer opens its fonts by path at run time, which the build can't
  // see. Without this a serverless deployment has no fonts and every download
  // fails. Any new route that draws a PDF needs an entry.
  outputFileTracingIncludes: {
    "/api/cover-letter/*/download": ["./lib/pdf/fonts/*.woff"],
    "/api/cv/*/download": ["./lib/pdf/fonts/*.woff"],
    "/api/portfolio/*/resume": ["./lib/pdf/fonts/*.woff"],
  },
  images: {
    remotePatterns: [
      // Avatars served from object storage (lib/storage.ts).
      { protocol: "https", hostname: "**.amazonaws.com" },
      { protocol: "https", hostname: "**.r2.dev" },
    ],
  },
};

// Source-map upload only happens when SENTRY_AUTH_TOKEN is present, so local
// and CI builds without it are unaffected.
export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  widenClientFileUpload: true,
  disableLogger: true,
  // Routes Sentry's browser requests through the app to dodge ad blockers.
  tunnelRoute: "/monitoring",
});
