// lib/db/index.ts
import { drizzle } from 'drizzle-orm/neon-http';
import { drizzle as drizzleSession } from 'drizzle-orm/neon-serverless';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { neon, Pool } from '@neondatabase/serverless';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is not set');
}

/**
 * The everyday client. Each query is one HTTP request: quick, and nothing to
 * keep open between requests. It CANNOT run an interactive transaction or hold
 * a row lock — use `withTransaction` for that.
 */
export const db = drizzle(neon(connectionString), { schema });

/** Either the everyday client or an open transaction. */
export type DbExecutor = PgDatabase<PgQueryResultHKT, typeof schema>;

/**
 * Run `fn` in a real transaction, over a WebSocket connection.
 *
 * The pool is opened and closed per call on purpose: on serverless hosts a
 * WebSocket must not outlive the request that opened it. That makes this slower
 * than `db`, so keep it for work that must be all-or-nothing, such as payments.
 *
 * Node 22+ has WebSocket built in, which is why no `ws` package is configured.
 */
export async function withTransaction<T>(
  fn: (tx: DbExecutor) => Promise<T>
): Promise<T> {
  const pool = new Pool({ connectionString, max: 1 });
  pool.on('error', (error: Error) => {
    console.error('Database connection error:', error);
  });

  try {
    return await drizzleSession(pool, { schema }).transaction((tx) => fn(tx));
  } finally {
    await pool.end();
  }
}
