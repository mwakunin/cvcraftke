import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { coverLetters } from "@/lib/db/schema";

/** One of this user's letters, or undefined, whoever else's it may be. */
export async function findCoverLetter(userId: string, id: string) {
  const [letter] = await db
    .select()
    .from(coverLetters)
    .where(and(eq(coverLetters.id, id), eq(coverLetters.userId, userId)));

  return letter;
}
