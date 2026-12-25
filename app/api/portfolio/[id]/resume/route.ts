// app/api/portfolio/[id]/resume/route.ts
import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { cvs, portfolios, portfolioAnalytics } from "@/lib/db/schema";
import { Errors, handleApiError } from "@/lib/api-error";
import { publicAj, resumeRateLimiter } from "@/lib/arcjet";
import { generateCVPDF } from "@/lib/pdf/generator";
import { pdfResponse } from "@/lib/pdf/response";
import { shouldWatermark } from "@/lib/subscription";

/** The CV behind a published portfolio, if its owner offers it for download. */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const decision = await publicAj
      .withRule(resumeRateLimiter)
      .protect(req, { requested: 1 });
    if (decision.isDenied()) throw Errors.TooManyRequests();

    const [row] = await db
      .select({ cv: cvs })
      .from(portfolios)
      .innerJoin(cvs, eq(cvs.id, portfolios.cvId))
      .where(
        and(
          eq(portfolios.id, id),
          eq(portfolios.isPublished, true),
          eq(portfolios.showResume, true)
        )
      );
    if (!row) throw Errors.NotFound("CV");

    // Same rule as the owner's own download, so this isn't a way round it.
    const watermarked = await shouldWatermark(row.cv.userId, row.cv.id);
    const pdf = await generateCVPDF(row.cv, {
      watermark: watermarked ? "CVCraft Free" : undefined,
    });

    await db
      .insert(portfolioAnalytics)
      .values({ portfolioId: id, event: "resume_download" });

    // Named after the person: the CV's title can be a private note such as
    // "Safaricom application".
    return pdfResponse(pdf, `${row.cv.personalInfo.fullName} CV`);
  } catch (error) {
    return handleApiError(error);
  }
}
