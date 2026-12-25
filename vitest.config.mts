import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Resolves the "@/*" paths from tsconfig.json natively.
    tsconfigPaths: true,
  },
  test: {
    environment: "node",
    // Drawing the first PDF reads every font from disk, which on a slow disk
    // takes longer than the default 5 seconds.
    testTimeout: 30_000,
    // No network. Tests that need a database use an in-memory Postgres built
    // from the committed migrations — see lib/test/db.ts.
    include: ["*.test.ts", "lib/**/*.test.ts", "app/**/*.test.ts"],
  },
});
