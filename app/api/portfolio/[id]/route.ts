// app/api/portfolio/[id]/route.ts
import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { portfolios } from "@/lib/db/schema";
import {
  Errors,
  handleApiError,
  requireAuth,
  successResponse,
  validateBody,
} from "@/lib/api-error";
import { assertOwnsCv, saveWithUniqueName } from "@/lib/portfolio-access";
import { isPaidUser } from "@/lib/subscription";
import { portfolioUpdateSchema } from "@/lib/validations/portfolio";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  try {
    const session = await requireAuth(req.headers);
    const { id } = await params;
    const updates = await validateBody(req, portfolioUpdateSchema);

    const mine = and(
      eq(portfolios.id, id),
      eq(portfolios.userId, session.user.id)
    );
    const [current] = await db
      .select({ isPublished: portfolios.isPublished })
      .from(portfolios)
      .where(mine);
    if (!current) throw Errors.NotFound("Portfolio");

    // Going online is the paid part. Taking a page down never is.
    if (
      updates.isPublished &&
      !current.isPublished &&
      !(await isPaidUser(session.user.id))
    ) {
      throw Errors.Forbidden("Publishing a portfolio needs Premium");
    }
    if (updates.cvId) await assertOwnsCv(session.user.id, updates.cvId);

    const saved = await saveWithUniqueName(() =>
      db
        .update(portfolios)
        .set({ ...updates, updatedAt: new Date() })
        .where(mine)
        .returning({ id: portfolios.id })
    );
    // Deleted in another tab since the check above.
    if (saved.length === 0) throw Errors.NotFound("Portfolio");

    return successResponse({ id });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: RouteContext) {
  try {
    const session = await requireAuth(req.headers);
    const { id } = await params;

    const deleted = await db
      .delete(portfolios)
      .where(
        and(eq(portfolios.id, id), eq(portfolios.userId, session.user.id))
      )
      .returning({ id: portfolios.id });

    if (deleted.length === 0) throw Errors.NotFound("Portfolio");

    return successResponse({ id });
  } catch (error) {
    return handleApiError(error);
  }
}
