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
  experienceSuggestionSchema,
  type ExperienceSuggestions,
} from "@/lib/validations/ai";

export async function POST(req: NextRequest) {
  try {
    const { user } = await requireAuth(req.headers);
    const { description, position, company } = await validateBody(
      req,
      experienceSuggestionSchema
    );

    return successResponse(
      await suggest<ExperienceSuggestions>(
        req,
        user.id,
        "experience",
        CV_PROMPTS.enhanceExperience(
          description,
          position || "Not given",
          company || "Not given"
        )
      )
    );
  } catch (error) {
    return handleApiError(error);
  }
}
