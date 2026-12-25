import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Resolves the "@/*" paths from tsconfig.json natively.
    tsconfigPaths: true,
  },
  test: {
    environment: "node",
    // Unit tests only — pure logic, no database or network. The entitlement
    // matrix is verified separately against a real database.
    include: ["lib/**/*.test.ts", "app/**/*.test.ts"],
  },
});
