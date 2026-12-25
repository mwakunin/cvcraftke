// app/api/ai/enhance-experience/route.ts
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
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Rate limiting
    const isFreeTier = !(await isPaidUser(session.user.id));
    const decision = await aj
      .withRule(isFreeTier ? aiRateLimiter : aiRateLimiterPremium)
      .protect(req, { userId: session.user.id, requested: 1 });

    if (decision.isDenied()) {
      return NextResponse.json(
        { error: "Rate limit exceeded" },
        { status: 429 }
      );
    }

    const { description, position, company } = await req.json();

    if (!description || description.length < 10) {
      return NextResponse.json(
        { error: "Description too short" },
        { status: 400 }
      );
    }

    // Generate enhancements
    const prompt = CV_PROMPTS.enhanceExperience(description, position, company);

    const enhanced = await generateText(prompt, {
      maxTokens: 1500,
      effort: "low",
    });

    const suggestions = parseJsonResponse(enhanced.text);

    // Track usage
    await db.insert(aiUsage).values({
      userId: session.user.id,
      type: "experience",
      tokensUsed: enhanced.inputTokens + enhanced.outputTokens,
      model: enhanced.modelId,
    });

    return NextResponse.json({
      success: true,
      suggestions,
    });
  } catch (error) {
    Sentry.captureException(error);
    console.error("Error enhancing experience:", error);

    return NextResponse.json(
      { error: "Failed to enhance experience" },
      { status: 500 }
    );
  }
}
