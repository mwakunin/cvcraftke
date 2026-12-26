import type { NextRequest } from "next/server";
import { suggestionsLeft, takeTurns } from "@/lib/allowance";
import { ApiError } from "@/lib/api-error";
import { generateText, parseJsonResponse } from "@/lib/ai/bedrock";
import { aiAttemptLimiter, aiRateLimiterPremium, aj } from "@/lib/arcjet";
import { withTransaction } from "@/lib/db";
import { aiUsage } from "@/lib/db/schema";
import { FREE_TIER_LIMITS } from "@/lib/plans";
import { isPaidUser } from "@/lib/subscription";

const allowanceSpent = () =>
  new ApiError(
    429,
    `The free plan includes ${FREE_TIER_LIMITS.aiSuggestionsPerDay} AI suggestions a day, and you've had today's. Upgrade for more.`,
    "ALLOWANCE_SPENT"
  );

/**
 * Ask for wording suggestions and count them against the user's allowance.
 * Validate the request first: each one that gets here is also an attempt, and
 * those are limited too.
 */
export async function suggest<T>(
  req: NextRequest,
  userId: string,
  type: "summary" | "experience",
  prompt: string
): Promise<T> {
  const isPaid = await isPaidUser(userId);
  if (!isPaid && (await suggestionsLeft(userId)) === 0) {
    throw allowanceSpent();
  }

  const decision = await aj
    .withRule(isPaid ? aiRateLimiterPremium : aiAttemptLimiter)
    .protect(req, { userId, requested: 1 });

  if (decision.isDenied()) {
    throw new ApiError(
      429,
      "That's a lot of suggestions in a short time. Try again later.",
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

  await withTransaction(async (tx) => {
    if (!isPaid) {
      // Others may have been answered while this one was.
      await takeTurns(userId, tx);
      if ((await suggestionsLeft(userId, tx)) === 0) throw allowanceSpent();
    }
    await tx.insert(aiUsage).values({
      userId,
      type,
      tokensUsed: generated.inputTokens + generated.outputTokens,
      model: generated.modelId,
    });
  });

  return suggestions;
}
