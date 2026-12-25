import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Resolves the "@/*" paths from tsconfig.json natively.
    tsconfigPaths: true,
  },
  test: {
    environment: "node",
    // No network. Tests that need a database use an in-memory Postgres built
    // from the committed migrations — see lib/test/db.ts.
    include: ["*.test.ts", "lib/**/*.test.ts", "app/**/*.test.ts"],
  },
});
