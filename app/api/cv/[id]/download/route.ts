// app/api/cv/[id]/download/route.ts
import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { cvs } from "@/lib/db/schema";
import { Errors, handleApiError, requireAuth } from "@/lib/api-error";
import { generateCVPDF } from "@/lib/pdf/generator";
import { pdfResponse } from "@/lib/pdf/response";
import { shouldWatermark } from "@/lib/subscription";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth(req.headers);
    const { id } = await params;

    const [cv] = await db
      .select()
      .from(cvs)
      .where(and(eq(cvs.id, id), eq(cvs.userId, session.user.id)));

    if (!cv) throw Errors.NotFound("CV");

    // Clean output for subscribers, and for a CV bought outright with the KES
    // 200 unlock. A lapsed subscriber keeps their CV but gets a watermark again
    // — unless they had unlocked that specific CV, which never expires.
    const watermarked = await shouldWatermark(session.user.id, cv.id);

    return pdfResponse(
      await generateCVPDF(cv, {
        watermark: watermarked ? "CVCraft Free" : undefined,
      }),
      cv.title
    );
  } catch (error) {
    return handleApiError(error);
  }
}
