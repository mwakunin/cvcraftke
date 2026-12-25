// app/api/cv/[id]/duplicate/route.ts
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
import { resolveTemplateAccess, spendCvCredit } from "@/lib/subscription";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth(req.headers);
    const { id } = await params;

    const [source] = await db
      .select()
      .from(cvs)
      .where(and(eq(cvs.id, id), eq(cvs.userId, session.user.id)))
      .limit(1);

    if (!source) throw Errors.NotFound("CV");

    // The unlock belongs to the original CV, not the user — a copy is a new,
    // locked CV. Without this, KES 200 would buy unlimited premium CVs.
    const access = await resolveTemplateAccess(
      session.user.id,
      source.templateId
    );

    if (!access.allowed) {
      throw Errors.Forbidden(
        "Copying this CV needs a premium plan or another single-CV unlock, " +
          "because unlocks apply to one CV only."
      );
    }

    // Explicit field list: id/timestamps are regenerated, and the ATS score is
    // deliberately not carried over — it describes the original scan.
    const [copy] = await db
      .insert(cvs)
      .values({
        userId: source.userId,
        title: `${source.title} (copy)`,
        templateId: source.templateId,
        accentColor: source.accentColor,
        isDefault: false,
        personalInfo: source.personalInfo,
        summary: source.summary,
        summaryEnhanced: source.summaryEnhanced,
        experience: source.experience,
        education: source.education,
        skills: source.skills,
        certifications: source.certifications,
        projects: source.projects,
      })
      .returning();

    if (access.spendCredit) {
      const spent = await spendCvCredit(session.user.id, copy.id);

      if (!spent) {
        await db.delete(cvs).where(eq(cvs.id, copy.id));
        throw Errors.Forbidden("Your CV unlock was already used.");
      }
    }

    return successResponse({ id: copy.id }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
