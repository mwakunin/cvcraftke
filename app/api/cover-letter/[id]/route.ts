// app/api/cover-letter/[id]/route.ts
import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { coverLetters } from "@/lib/db/schema";
import {
  Errors,
  handleApiError,
  requireAuth,
  successResponse,
  validateBody,
} from "@/lib/api-error";
import { coverLetterUpdateSchema } from "@/lib/validations/cover-letter";

type Context = { params: Promise<{ id: string }> };

const owned = (userId: string, id: string) =>
  and(eq(coverLetters.id, id), eq(coverLetters.userId, userId));

export async function PATCH(req: NextRequest, { params }: Context) {
  try {
    const { user } = await requireAuth(req.headers);
    const { id } = await params;
    const changes = await validateBody(req, coverLetterUpdateSchema);

    const [updated] = await db
      .update(coverLetters)
      .set(changes)
      .where(owned(user.id, id))
      .returning({ id: coverLetters.id });
    if (!updated) throw Errors.NotFound("Cover letter");

    return successResponse(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: Context) {
  try {
    const { user } = await requireAuth(req.headers);
    const { id } = await params;

    const [deleted] = await db
      .delete(coverLetters)
      .where(owned(user.id, id))
      .returning({ id: coverLetters.id });
    if (!deleted) throw Errors.NotFound("Cover letter");

    return successResponse(deleted);
  } catch (error) {
    return handleApiError(error);
  }
}
