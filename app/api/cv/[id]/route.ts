// app/api/cv/[id]/route.ts
import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { cvs } from "@/lib/db/schema";
import { cvUpdateSchema } from "@/lib/validations/cv";
import {
  Errors,
  handleApiError,
  requireAuth,
  successResponse,
  validateBody,
} from "@/lib/api-error";
import { canUseTemplate, isCvUnlocked } from "@/lib/subscription";

type RouteContext = { params: Promise<{ id: string }> };

/** Fetch a CV, scoped to its owner. Returns null when absent or not theirs. */
async function getOwnedCv(id: string, userId: string) {
  const [cv] = await db
    .select()
    .from(cvs)
    .where(and(eq(cvs.id, id), eq(cvs.userId, userId)))
    .limit(1);

  return cv ?? null;
}

export async function GET(req: NextRequest, { params }: RouteContext) {
  try {
    const session = await requireAuth(req.headers);
    const { id } = await params;

    const cv = await getOwnedCv(id, session.user.id);
    if (!cv) throw Errors.NotFound("CV");

    return successResponse({
      ...cv,
      isUnlocked: await isCvUnlocked(cv.id),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  try {
    const session = await requireAuth(req.headers);
    const { id } = await params;

    const cv = await getOwnedCv(id, session.user.id);
    if (!cv) throw Errors.NotFound("CV");

    const updates = await validateBody(req, cvUpdateSchema);

    // Re-check entitlement on template change — otherwise a free user could
    // create on the free template, then edit their way onto a premium one.
    // Scoped to this CV so a KES 200 unlock counts.
    if (updates.templateId && updates.templateId !== cv.templateId) {
      const allowed = await canUseTemplate(
        session.user.id,
        updates.templateId,
        cv.id
      );

      if (!allowed) {
        throw Errors.Forbidden(
          "This template requires a premium plan or a single-CV unlock."
        );
      }
    }

    const [updated] = await db
      .update(cvs)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(cvs.id, id), eq(cvs.userId, session.user.id)))
      .returning();

    return successResponse({ id: updated.id });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: RouteContext) {
  try {
    const session = await requireAuth(req.headers);
    const { id } = await params;

    const deleted = await db
      .delete(cvs)
      .where(and(eq(cvs.id, id), eq(cvs.userId, session.user.id)))
      .returning({ id: cvs.id });

    if (deleted.length === 0) throw Errors.NotFound("CV");

    return successResponse({ id });
  } catch (error) {
    return handleApiError(error);
  }
}
