// app/api/ai/enhance-summary/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { isPaidUser } from "@/lib/subscription";
import { aj, aiRateLimiter, aiRateLimiterPremium } from "@/lib/arcjet";
import { generateText, parseJsonResponse } from "@/lib/ai/bedrock";
import { CV_PROMPTS } from "@/lib/ai/prompts";
import { db } from "@/lib/db";
import { aiUsage } from "@/lib/db/schema";
import * as Sentry from "@sentry/nextjs";

export async function POST(req: NextRequest) {
  try {
    // 1. Authentication
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Rate limiting
    const isFreeTier = !(await isPaidUser(session.user.id));
    const decision = await aj
      .withRule(isFreeTier ? aiRateLimiter : aiRateLimiterPremium)
      .protect(req, { userId: session.user.id, requested: 1 });

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        return NextResponse.json(
          {
            error: "Rate limit exceeded",
            message: isFreeTier
              ? "You've reached your daily limit. Upgrade to premium for unlimited AI enhancements!"
              : "Please try again later.",
          },
          { status: 429 }
        );
      }
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 3. Parse request
    const { summary, role } = await req.json();

    if (!summary || summary.length < 10) {
      return NextResponse.json(
        { error: "Summary too short" },
        { status: 400 }
      );
    }

    // 4. Generate AI enhancements
    const prompt = CV_PROMPTS.enhanceSummary(summary, role);

    const enhanced = await generateText(prompt, {
      maxTokens: 1000,
      effort: "low",
    });

    // 5. Parse JSON response
    const suggestions = parseJsonResponse(enhanced.text);

    // 6. Track usage
    await db.insert(aiUsage).values({
      userId: session.user.id,
      type: "summary",
      tokensUsed: enhanced.inputTokens + enhanced.outputTokens,
      model: enhanced.modelId,
    });

    // 7. Return response
    return NextResponse.json({
      success: true,
      suggestions,
    });
  } catch (error) {
    Sentry.captureException(error);
    console.error("Error enhancing summary:", error);

    return NextResponse.json(
      { error: "Failed to enhance summary" },
      { status: 500 }
    );
  }
}
