import { NextRequest } from "next/server";
import { CV_PROMPTS } from "@/lib/ai/prompts";
import { suggest } from "@/lib/ai/suggestions";
import {
  handleApiError,
  requireAuth,
  successResponse,
  validateBody,
} from "@/lib/api-error";
import {
  summarySuggestionSchema,
  type SummarySuggestions,
} from "@/lib/validations/ai";

export async function POST(req: NextRequest) {
  try {
    const { user } = await requireAuth(req.headers);
    const { summary, role } = await validateBody(req, summarySuggestionSchema);

    return successResponse(
      await suggest<SummarySuggestions>(
        req,
        user.id,
        "summary",
        CV_PROMPTS.enhanceSummary(summary, role)
      )
    );
  } catch (error) {
    return handleApiError(error);
  }
}
