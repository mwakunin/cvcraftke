import type { Config } from "drizzle-kit";
import * as dotenv from "dotenv";

// drizzle-kit runs outside Next.js, so .env.local is not loaded for us.
dotenv.config({ path: ".env.local" });

export default {
  schema: "./lib/db/schema.ts",
  out: "./lib/db/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  verbose: true,
  strict: true,
} satisfies Config;
