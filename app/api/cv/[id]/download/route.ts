// app/api/cv/[id]/download/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { cvs } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { generateCVPDF } from "@/lib/pdf/generator";
import { shouldWatermark } from "@/lib/subscription";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get CV
    const [cv] = await db
      .select()
      .from(cvs)
      .where(eq(cvs.id, id));

    if (!cv) {
      return NextResponse.json({ error: "CV not found" }, { status: 404 });
    }

    if (cv.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Clean output for subscribers, and for a CV bought outright with the KES
    // 200 unlock. A lapsed subscriber keeps their CV but gets a watermark again
    // — unless they had unlocked that specific CV, which never expires.
    const watermarked = await shouldWatermark(session.user.id, cv.id);

    const pdfBuffer = await generateCVPDF(cv, {
      watermark: watermarked ? "CVCraft Free" : undefined,
    });

    // Return PDF (Uint8Array — Buffer is not a valid BodyInit)
    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${cv.title.replace(/[^a-z0-9]/gi, "_")}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Error generating PDF:", error);
    return NextResponse.json(
      { error: "Failed to generate PDF" },
      { status: 500 }
    );
  }
}
