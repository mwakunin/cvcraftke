// app/api/portfolio/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { portfolios, cvs } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { isPaidUser } from "@/lib/subscription";
import * as Sentry from "@sentry/nextjs";

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if premium user
    if (!(await isPaidUser(session.user.id))) {
      return NextResponse.json(
        { error: "Portfolio websites are a premium feature" },
        { status: 403 }
      );
    }

    const {
      cvId,
      subdomain,
      theme,
      primaryColor,
      fontFamily,
      showContactForm,
      showSocialLinks,
      showResume,
      seoTitle,
      seoDescription,
    } = await req.json();

    // Validate subdomain
    if (!subdomain || subdomain.length < 3) {
      return NextResponse.json(
        { error: "Subdomain must be at least 3 characters" },
        { status: 400 }
      );
    }

    // Check if subdomain is available
    const [existingPortfolio] = await db
      .select()
      .from(portfolios)
      .where(eq(portfolios.subdomain, subdomain));

    if (existingPortfolio) {
      return NextResponse.json(
        { error: "Subdomain is already taken" },
        { status: 400 }
      );
    }

    // Verify CV ownership
    const [cv] = await db
      .select()
      .from(cvs)
      .where(and(eq(cvs.id, cvId), eq(cvs.userId, session.user.id)));

    if (!cv) {
      return NextResponse.json({ error: "CV not found" }, { status: 404 });
    }

    // Create portfolio
    const [newPortfolio] = await db
      .insert(portfolios)
      .values({
        userId: session.user.id,
        cvId,
        subdomain: subdomain.toLowerCase(),
        theme,
        primaryColor,
        fontFamily,
        showContactForm,
        showSocialLinks,
        showResume,
        seoTitle,
        seoDescription,
        isPublished: true,
      })
      .returning();

    return NextResponse.json({
      success: true,
      id: newPortfolio.id,
      subdomain: newPortfolio.subdomain,
      url: `https://${newPortfolio.subdomain}.cvcraftsite.com`,
    });
  } catch (error) {
    Sentry.captureException(error);
    console.error("Error creating portfolio:", error);

    return NextResponse.json(
      { error: "Failed to create portfolio" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user's portfolios
    const userPortfolios = await db
      .select()
      .from(portfolios)
      .where(eq(portfolios.userId, session.user.id));

    return NextResponse.json(userPortfolios);
  } catch (error) {
    console.error("Error fetching portfolios:", error);
    return NextResponse.json(
      { error: "Failed to fetch portfolios" },
      { status: 500 }
    );
  }
}
