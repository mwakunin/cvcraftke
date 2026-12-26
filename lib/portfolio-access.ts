import * as Sentry from "@sentry/nextjs";
import { and, eq } from "drizzle-orm";
import { ApiError, Errors, isUniqueViolation } from "@/lib/api-error";
import { db } from "@/lib/db";
import { cvs, portfolioAnalytics } from "@/lib/db/schema";

/** A portfolio publishes the CV it points at, so it must be the user's own. */
export async function assertOwnsCv(userId: string, cvId: string) {
  const [cv] = await db
    .select({ id: cvs.id })
    .from(cvs)
    .where(and(eq(cvs.id, cvId), eq(cvs.userId, userId)));

  if (!cv) throw Errors.NotFound("CV");
}

/**
 * Run a write that sets a portfolio's name. The database decides whether the
 * name is free: checking first would let two people pass the check together.
 */
export async function saveWithUniqueName<T>(write: () => Promise<T>) {
  try {
    return await write();
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    throw new ApiError(
      409,
      "That address is already taken. Try another.",
      "NAME_TAKEN"
    );
  }
}

/**
 * Count something a visitor has already done. A failure is reported to us, not
 * to them: told that their message wasn't sent, they would send it again.
 */
export async function countEvent(
  portfolioId: string,
  event: "contact_form" | "resume_download"
) {
  try {
    await db.insert(portfolioAnalytics).values({ portfolioId, event });
  } catch (error) {
    console.error(`Couldn't count a ${event}:`, error);
    Sentry.captureException(error);
  }
}
