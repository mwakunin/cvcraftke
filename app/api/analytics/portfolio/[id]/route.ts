// app/api/analytics/portfolio/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { portfolios, portfolioAnalytics } from "@/lib/db/schema";
import { eq, and, gte, sql } from "drizzle-orm";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify ownership
    const [portfolio] = await db
      .select()
      .from(portfolios)
      .where(
        and(
          eq(portfolios.id, id),
          eq(portfolios.userId, session.user.id)
        )
      );

    if (!portfolio) {
      return NextResponse.json(
        { error: "Portfolio not found" },
        { status: 404 }
      );
    }

    // Get date range from query params
    const searchParams = req.nextUrl.searchParams;
    const days = parseInt(searchParams.get("days") || "30");
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Total views
    const totalViews = portfolio.views;

    // Views over time
    const viewsByDay = await db
      .select({
        date: sql<string>`DATE(created_at)`,
        count: sql<number>`COUNT(*)`,
      })
      .from(portfolioAnalytics)
      .where(
        and(
          eq(portfolioAnalytics.portfolioId, id),
          eq(portfolioAnalytics.event, "view"),
          gte(portfolioAnalytics.createdAt, startDate)
        )
      )
      .groupBy(sql`DATE(created_at)`)
      .orderBy(sql`DATE(created_at)`);

    // Contact form submissions
    const [contactFormCount] = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(portfolioAnalytics)
      .where(
        and(
          eq(portfolioAnalytics.portfolioId, id),
          eq(portfolioAnalytics.event, "contact_form"),
          gte(portfolioAnalytics.createdAt, startDate)
        )
      );

    // Resume downloads
    const [resumeDownloadCount] = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(portfolioAnalytics)
      .where(
        and(
          eq(portfolioAnalytics.portfolioId, id),
          eq(portfolioAnalytics.event, "resume_download"),
          gte(portfolioAnalytics.createdAt, startDate)
        )
      );

    // Top referrers
    const topReferrers = await db
      .select({
        referrer: portfolioAnalytics.referrer,
        count: sql<number>`COUNT(*)`,
      })
      .from(portfolioAnalytics)
      .where(
        and(
          eq(portfolioAnalytics.portfolioId, id),
          gte(portfolioAnalytics.createdAt, startDate),
          sql`referrer IS NOT NULL`
        )
      )
      .groupBy(portfolioAnalytics.referrer)
      .orderBy(sql`COUNT(*) DESC`)
      .limit(5);

    // Recent events
    const recentEvents = await db
      .select()
      .from(portfolioAnalytics)
      .where(eq(portfolioAnalytics.portfolioId, id))
      .orderBy(sql`created_at DESC`)
      .limit(20);

    return NextResponse.json({
      summary: {
        totalViews,
        contactFormSubmissions: contactFormCount.count,
        resumeDownloads: resumeDownloadCount.count,
        conversionRate:
          totalViews > 0
            ? ((contactFormCount.count / totalViews) * 100).toFixed(2)
            : 0,
      },
      charts: {
        viewsByDay,
      },
      topReferrers,
      recentEvents,
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 }
    );
  }
}
