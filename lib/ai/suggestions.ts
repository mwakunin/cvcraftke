import type { NextRequest } from "next/server";
import { ApiError } from "@/lib/api-error";
import { generateText, parseJsonResponse } from "@/lib/ai/bedrock";
import { aiRateLimiter, aiRateLimiterPremium, aj } from "@/lib/arcjet";
import { db } from "@/lib/db";
import { aiUsage } from "@/lib/db/schema";
import { FREE_TIER_LIMITS } from "@/lib/plans";
import { isPaidUser } from "@/lib/subscription";

/**
 * Ask for wording suggestions and count them against the user's allowance.
 * Validate the request first: a refused one shouldn't cost a free user one of
 * the day's few.
 */
export async function suggest<T>(
  req: NextRequest,
  userId: string,
  type: "summary" | "experience",
  prompt: string
): Promise<T> {
  const isPaid = await isPaidUser(userId);
  const decision = await aj
    .withRule(isPaid ? aiRateLimiterPremium : aiRateLimiter)
    .protect(req, { userId, requested: 1 });

  if (decision.isDenied()) {
    throw new ApiError(
      429,
      isPaid
        ? "That's a lot of suggestions in a short time. Try again later."
        : `The free plan includes ${FREE_TIER_LIMITS.aiSuggestionsPerDay} AI suggestions a day, and you've had today's. Upgrade for more.`,
      "RATE_LIMIT_EXCEEDED"
    );
  }

  // The ceiling covers the model's thinking as well as its answer, so it is set
  // well above the length of three suggestions. Only what is used is charged.
  const generated = await generateText(prompt, {
    maxTokens: 4000,
    effort: "low",
  });
  const suggestions = parseJsonResponse<T>(generated.text);

  await db.insert(aiUsage).values({
    userId,
    type,
    tokensUsed: generated.inputTokens + generated.outputTokens,
    model: generated.modelId,
  });

  return suggestions;
}
