// app/api/cover-letter/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { coverLetters } from "@/lib/db/schema";
import * as Sentry from "@sentry/nextjs";

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      cvId,
      jobTitle,
      companyName,
      hiringManagerName,
      jobDescription,
      content,
      tone,
    } = await req.json();

    if (!jobTitle || !companyName || !content) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const [newCoverLetter] = await db
      .insert(coverLetters)
      .values({
        userId: session.user.id,
        cvId: cvId || null,
        jobTitle,
        companyName,
        hiringManagerName: hiringManagerName || null,
        jobDescription: jobDescription || null,
        content,
        tone,
      })
      .returning();

    return NextResponse.json({
      success: true,
      id: newCoverLetter.id,
    });
  } catch (error) {
    Sentry.captureException(error);
    console.error("Error saving cover letter:", error);

    return NextResponse.json(
      { error: "Failed to save cover letter" },
      { status: 500 }
    );
  }
}
