// app/api/cv/[id]/ats/route.ts
import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { aiUsage, cvs } from "@/lib/db/schema";
import { auth } from "@/lib/auth/auth";
import { aj, atsRateLimiter } from "@/lib/arcjet";
import { generateText, parseJsonResponse } from "@/lib/ai/bedrock";
import { ATS_OPTIMIZATION_PROMPT } from "@/lib/ai/prompts";
import { cvToPlainText } from "@/lib/ai/cv-text";
import { isCvUnlocked, isPaidUser } from "@/lib/subscription";
import * as Sentry from "@sentry/nextjs";

interface AtsResult {
  overallScore: number;
  categoryScores: Record<string, number>;
  recommendations: string[];
  strengths: string[];
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const [cv] = await db
      .select()
      .from(cvs)
      .where(and(eq(cvs.id, id), eq(cvs.userId, session.user.id)))
      .limit(1);

    if (!cv) {
      return NextResponse.json({ error: "CV not found" }, { status: 404 });
    }

    // Premium feature — subscribers, or a CV bought outright with the KES 200
    // unlock (that buys the whole CV, scanner included).
    const entitled =
      (await isPaidUser(session.user.id)) || (await isCvUnlocked(cv.id));

    if (!entitled) {
      return NextResponse.json(
        {
          error:
            "The ATS scanner is a premium feature. Upgrade or unlock this CV to use it.",
        },
        { status: 403 }
      );
    }

    // The most expensive call in the app — its own bucket.
    const decision = await aj
      .withRule(atsRateLimiter)
      .protect(req, { userId: session.user.id, requested: 1 });

    if (decision.isDenied()) {
      return NextResponse.json(
        { error: "Too many scans. Please try again shortly." },
        { status: 429 }
      );
    }

    const result = await generateText(ATS_OPTIMIZATION_PROMPT(cvToPlainText(cv)), {
      // Covers the model's thinking as well as its answer.
      maxTokens: 4000,
      effort: "medium",
    });

    const analysis = parseJsonResponse<AtsResult>(result.text);

    // Clamp — the score is persisted and rendered as a percentage.
    const score = Math.max(0, Math.min(100, Math.round(analysis.overallScore)));

    await db
      .update(cvs)
      .set({ atsScore: score, atsLastChecked: new Date() })
      .where(eq(cvs.id, cv.id));

    await db.insert(aiUsage).values({
      userId: session.user.id,
      type: "ats_scan",
      tokensUsed: result.inputTokens + result.outputTokens,
      model: result.modelId,
    });

    return NextResponse.json({
      success: true,
      ...analysis,
      overallScore: score,
    });
  } catch (error) {
    Sentry.captureException(error);
    console.error("ATS scan error:", error);

    return NextResponse.json(
      { error: "Could not analyse this CV. Please try again." },
      { status: 500 }
    );
  }
}
