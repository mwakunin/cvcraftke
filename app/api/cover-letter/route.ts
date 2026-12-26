// app/api/cover-letter/route.ts
import { NextRequest } from "next/server";
import { and, count, eq, gte } from "drizzle-orm";
import { db, withTransaction } from "@/lib/db";
import { aiUsage, coverLetters, cvs } from "@/lib/db/schema";
import { generateText } from "@/lib/ai/bedrock";
import { cvToPlainText } from "@/lib/ai/cv-text";
import { CV_PROMPTS } from "@/lib/ai/prompts";
import {
  ApiError,
  Errors,
  handleApiError,
  requireAuth,
  successResponse,
  validateBody,
} from "@/lib/api-error";
import {
  aiRateLimiterPremium,
  aj,
  coverLetterAttemptLimiter,
} from "@/lib/arcjet";
import { composeLetter } from "@/lib/cover-letter";
import { FREE_TIER_LIMITS } from "@/lib/plans";
import { isPaidUser } from "@/lib/subscription";
import { newCoverLetterSchema } from "@/lib/validations/cover-letter";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Has a free user had this week's letters? Counted from letters actually
 * written, so a failed attempt costs nothing, and from `ai_usage` rather than
 * the letters themselves, so deleting one doesn't buy another.
 */
async function weeklyAllowanceSpent(userId: string) {
  const [{ written }] = await db
    .select({ written: count() })
    .from(aiUsage)
    .where(
      and(
        eq(aiUsage.userId, userId),
        eq(aiUsage.type, "cover_letter"),
        gte(aiUsage.createdAt, new Date(Date.now() - WEEK_MS))
      )
    );
  return written >= FREE_TIER_LIMITS.coverLettersPerWeek;
}

/** Write a letter and save it, so that leaving the page can't lose it. */
export async function POST(req: NextRequest) {
  try {
    const { user } = await requireAuth(req.headers);
    const { includeContactInfo, ...details } = await validateBody(
      req,
      newCoverLetterSchema
    );

    const [cv] = details.cvId
      ? await db
          .select()
          .from(cvs)
          .where(and(eq(cvs.id, details.cvId), eq(cvs.userId, user.id)))
      : [];
    if (details.cvId && !cv) throw Errors.NotFound("CV");

    const isPaid = await isPaidUser(user.id);
    if (!isPaid && (await weeklyAllowanceSpent(user.id))) {
      throw new ApiError(
        403,
        "The free plan includes 1 cover letter a week, and you've had this week's. Upgrade to write more.",
        "ALLOWANCE_SPENT"
      );
    }

    const decision = await aj
      .withRule(isPaid ? aiRateLimiterPremium : coverLetterAttemptLimiter)
      .protect(req, { userId: user.id, requested: 1 });
    if (decision.isDenied()) {
      throw new ApiError(
        429,
        "That's a lot of letters in a short time. Try again later.",
        "RATE_LIMIT_EXCEEDED"
      );
    }

    const generated = await generateText(
      CV_PROMPTS.coverLetterBody({
        ...details,
        background: cv ? cvToPlainText(cv) : null,
      }),
      { maxTokens: 4000, effort: "medium" }
    );

    const info = cv?.personalInfo;
    const content = composeLetter({
      name: info?.fullName?.trim() || user.name,
      contacts: includeContactInfo
        ? [info?.email, info?.phone, info?.location].filter(
            (line): line is string => Boolean(line?.trim())
          )
        : [],
      recipient: details.hiringManagerName,
      companyName: details.companyName,
      jobTitle: details.jobTitle,
      body: generated.text,
    });

    const id = await withTransaction(async (tx) => {
      await tx.insert(aiUsage).values({
        userId: user.id,
        type: "cover_letter",
        tokensUsed: generated.inputTokens + generated.outputTokens,
        model: generated.modelId,
      });
      const [letter] = await tx
        .insert(coverLetters)
        .values({ ...details, userId: user.id, content })
        .returning({ id: coverLetters.id });
      return letter.id;
    });

    return successResponse({ id }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
