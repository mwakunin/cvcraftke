import { and, eq } from "drizzle-orm";
import { ApiError, Errors, isUniqueViolation } from "@/lib/api-error";
import { db } from "@/lib/db";
import { cvs } from "@/lib/db/schema";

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
