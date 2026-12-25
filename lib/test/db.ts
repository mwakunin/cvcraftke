import { PGlite } from "@electric-sql/pglite";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/lib/db/schema";

/**
 * A real Postgres, in memory, for tests that need one.
 *
 * It is built from the committed migrations rather than from schema.ts, so a
 * schema change without a migration fails here too. Use it as the module mock:
 *
 *   vi.mock("@/lib/db", async () => (await import("@/lib/test/db")).createTestDb());
 *
 * One limit: it has a single connection, so transactions run one after another.
 * It can show that a guard holds, not that two servers can't deadlock.
 */
export async function createTestDb() {
  const db = drizzle(new PGlite(), { schema });
  await migrate(db, { migrationsFolder: "lib/db/migrations" });

  return {
    db,
    withTransaction: <T>(fn: (tx: typeof db) => Promise<T>) =>
      db.transaction((tx) => fn(tx as unknown as typeof db)),
    /** Empty every table between tests. */
    reset: () =>
      db.execute(sql`TRUNCATE "user", "payments", "templates", "verification" CASCADE`),
  };
}

export type TestDbModule = Awaited<ReturnType<typeof createTestDb>>;
