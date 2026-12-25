// app/api/cover-letter/[id]/download/route.ts
import { NextRequest } from "next/server";
import { Errors, handleApiError, requireAuth } from "@/lib/api-error";
import { findCoverLetter } from "@/lib/cover-letter-access";
import { generateLetterPDF } from "@/lib/pdf/letter";
import { pdfResponse } from "@/lib/pdf/response";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user } = await requireAuth(req.headers);
    const { id } = await params;

    const letter = await findCoverLetter(user.id, id);
    if (!letter) throw Errors.NotFound("Cover letter");

    const title = `Cover letter - ${letter.jobTitle} - ${letter.companyName}`;
    return pdfResponse(await generateLetterPDF(letter.content, title), title);
  } catch (error) {
    return handleApiError(error);
  }
}
