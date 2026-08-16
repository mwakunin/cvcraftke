// app/api/cv/route.ts
import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { cvs } from "@/lib/db/schema";
import { cvSchema } from "@/lib/validations/cv";
import {
  Errors,
  handleApiError,
  requireAuth,
  validateBody,
  successResponse,
} from "@/lib/api-error";
import { resolveTemplateAccess, spendCvCredit } from "@/lib/subscription";

export async function POST(req: NextRequest) {
  try {
    // Require authentication
    const session = await requireAuth(req.headers);

    // Validate request body
    const validatedData = await validateBody(req, cvSchema);

    // Premium templates are the paywall — enforce it here, not just in the UI.
    // A user with an unspent KES 200 credit is allowed through, and the credit
    // is bound to the CV created below.
    const access = await resolveTemplateAccess(
      session.user.id,
      validatedData.templateId
    );

    if (!access.allowed) {
      throw Errors.Forbidden(
        "This template requires a premium plan or a single-CV unlock."
      );
    }

    // Create CV
    const [newCV] = await db
      .insert(cvs)
      .values({
        userId: session.user.id,
        title: validatedData.title,
        templateId: validatedData.templateId,
        accentColor: validatedData.accentColor,
        personalInfo: validatedData.personalInfo,
        summary: validatedData.summary,
        summaryEnhanced: validatedData.summaryEnhanced,
        experience: validatedData.experience || [],
        education: validatedData.education || [],
        skills: validatedData.skills || { technical: [], soft: [], languages: [] },
        certifications: validatedData.certifications || [],
        projects: validatedData.projects || [],
      })
      .returning();

    // Bind the credit only now that the CV exists to bind it to. If this fails
    // (a concurrent request spent the last credit), undo the CV rather than
    // hand out a premium template for free.
    if (access.spendCredit) {
      const spent = await spendCvCredit(session.user.id, newCV.id);

      if (!spent) {
        await db.delete(cvs).where(eq(cvs.id, newCV.id));
        throw Errors.Forbidden(
          "Your CV unlock was already used. Buy another to use this template."
        );
      }
    }

    return successResponse({ id: newCV.id }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
