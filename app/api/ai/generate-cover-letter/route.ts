// app/api/ai/generate-cover-letter/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { isPaidUser } from "@/lib/subscription";
import { aj, coverLetterRateLimiter, aiRateLimiterPremium } from "@/lib/arcjet";
import { generateText } from "@/lib/ai/bedrock";
import { CV_PROMPTS } from "@/lib/ai/prompts";
import { db } from "@/lib/db";
import { cvs, aiUsage } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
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
      .withRule(isFreeTier ? coverLetterRateLimiter : aiRateLimiterPremium)
      .protect(req, { userId: session.user.id, requested: 1 });

    if (decision.isDenied()) {
      return NextResponse.json(
        {
          error: "Rate limit exceeded",
          message: isFreeTier
            ? "Free plan allows 1 cover letter per week. Upgrade for unlimited!"
            : "Please try again later.",
        },
        { status: 429 }
      );
    }

    const {
      cvId,
      jobTitle,
      companyName,
      jobDescription,
      hiringManagerName,
      tone,
    } = await req.json();

    if (!jobTitle || !companyName) {
      return NextResponse.json(
        { error: "Job title and company name are required" },
        { status: 400 }
      );
    }

    // Get CV data if provided
    let cvData = null;
    if (cvId) {
      const [cv] = await db
        .select()
        .from(cvs)
        .where(eq(cvs.id, cvId));

      if (cv && cv.userId === session.user.id) {
        cvData = cv;
      }
    }

    // Build prompt data
    const promptData = {
      jobTitle: jobTitle as string,
      companyName: companyName as string,
      jobDescription: jobDescription as string | undefined,
      hiringManagerName: hiringManagerName as string | undefined,
      tone: (tone as string) || "professional",
      cvSummary: cvData?.summary ?? undefined,
      experience: cvData?.experience?.[0]?.description,
      skills: cvData?.skills?.technical || [],
    };

    // Generate cover letter
    const prompt = CV_PROMPTS.generateCoverLetter(promptData);

    const generated = await generateText(prompt, {
      maxTokens: 2000,
      effort: "medium",
    });

    // Track usage
    await db.insert(aiUsage).values({
      userId: session.user.id,
      type: "cover_letter",
      tokensUsed: generated.inputTokens + generated.outputTokens,
      model: generated.modelId,
    });

    return NextResponse.json({
      success: true,
      content: generated.text,
    });
  } catch (error) {
    Sentry.captureException(error);
    console.error("Error generating cover letter:", error);

    return NextResponse.json(
      { error: "Failed to generate cover letter" },
      { status: 500 }
    );
  }
}
