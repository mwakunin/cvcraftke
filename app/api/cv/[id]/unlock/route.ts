// app/api/cv/[id]/unlock/route.ts
import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { cvs } from "@/lib/db/schema";
import {
  Errors,
  handleApiError,
  requireAuth,
  successResponse,
} from "@/lib/api-error";
import { countUnspentCvCredits, isCvUnlocked, spendCvCredit } from "@/lib/subscription";

/**
 * Spend a purchased KES 200 credit on an existing CV.
 *
 * The other way to spend one is implicitly at creation, when a premium template
 * is chosen. This path covers the CV that already exists — typically built on
 * the free template, and now wanted watermark-free.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth(req.headers);
    const { id } = await params;

    const [cv] = await db
      .select({ id: cvs.id })
      .from(cvs)
      .where(and(eq(cvs.id, id), eq(cvs.userId, session.user.id)))
      .limit(1);

    if (!cv) throw Errors.NotFound("CV");

    if (await isCvUnlocked(cv.id)) {
      return successResponse({ id: cv.id, alreadyUnlocked: true });
    }

    if ((await countUnspentCvCredits(session.user.id)) === 0) {
      throw Errors.Forbidden(
        "You have no unused CV unlocks. Buy one to unlock this CV."
      );
    }

    if (!(await spendCvCredit(session.user.id, cv.id))) {
      throw Errors.Forbidden("Your CV unlock was already used.");
    }

    return successResponse({ id: cv.id, unlocked: true });
  } catch (error) {
    return handleApiError(error);
  }
}
