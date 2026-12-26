import { and, desc, eq, gte, inArray } from "drizzle-orm";
import { db, type DbExecutor } from "@/lib/db";
import { aiUsage, users } from "@/lib/db/schema";
import { DAY_MS, startOfDay } from "@/lib/kenyan-time";
import { FREE_TIER_LIMITS } from "@/lib/plans";

/**
 * What a free account has left. Counted from `ai_usage`, which is written only
 * when the model has answered: a failed attempt costs nothing, and deleting a
 * letter doesn't buy another. The routes and the dashboard both ask here, so
 * the figure someone reads is the one they get.
 */
const WEEK_MS = 7 * DAY_MS;

async function usedSince(
  userId: string,
  types: string[],
  since: Date,
  executor: DbExecutor = db
): Promise<Date[]> {
  const rows = await executor
    .select({ createdAt: aiUsage.createdAt })
    .from(aiUsage)
    .where(
      and(
        eq(aiUsage.userId, userId),
        inArray(aiUsage.type, types),
        gte(aiUsage.createdAt, since)
      )
    )
    .orderBy(desc(aiUsage.createdAt));
  return rows.flatMap((row) => row.createdAt ?? []);
}

/**
 * Makes requests from one account take turns until the transaction ends. Count
 * again after it: another may have been recorded while the model was writing.
 */
export async function takeTurns(userId: string, tx: DbExecutor) {
  await tx
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, userId))
    .for("no key update");
}

const left = (limit: number, used: number) => Math.max(0, limit - used);

/** AI suggestions left today. The day starts at midnight in Kenya. */
export async function suggestionsLeft(
  userId: string,
  executor?: DbExecutor
): Promise<number> {
  const used = await usedSince(
    userId,
    ["summary", "experience"],
    startOfDay(),
    executor
  );
  return left(FREE_TIER_LIMITS.aiSuggestionsPerDay, used.length);
}

/** Cover letters left, and when there is another if there are none. */
export async function lettersLeft(
  userId: string,
  executor?: DbExecutor
): Promise<{ count: number; next: Date | null }> {
  const limit = FREE_TIER_LIMITS.coverLettersPerWeek;
  const used = await usedSince(
    userId,
    ["cover_letter"],
    new Date(Date.now() - WEEK_MS),
    executor
  );
  const count = left(limit, used.length);

  return {
    count,
    // The one that has to turn a week old for the number to come back up.
    next: count ? null : new Date(used[limit - 1].getTime() + WEEK_MS),
  };
}
