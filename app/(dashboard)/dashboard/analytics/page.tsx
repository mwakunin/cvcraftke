// app/(dashboard)/dashboard/analytics/page.tsx
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { cvs, coverLetters, portfolios, aiUsage } from "@/lib/db/schema";
import { eq, and, count, sql, gte } from "drizzle-orm";
import { AnalyticsDashboard } from "@/components/analytics/AnalyticsDashboard";

export const metadata: Metadata = {
  title: "Analytics | CVCraft",
};

export default async function AnalyticsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  // Get user statistics
  const [cvsCount] = await db
    .select({ count: count() })
    .from(cvs)
    .where(eq(cvs.userId, session.user.id));

  const [coverLettersCount] = await db
    .select({ count: count() })
    .from(coverLetters)
    .where(eq(coverLetters.userId, session.user.id));

  const [portfoliosCount] = await db
    .select({ count: count() })
    .from(portfolios)
    .where(eq(portfolios.userId, session.user.id));

  const [aiUsageCount] = await db
    .select({ count: count() })
    .from(aiUsage)
    .where(eq(aiUsage.userId, session.user.id));

  // Get portfolio views
  const [portfolioViewsResult] = await db
    .select({ totalViews: sql<number>`COALESCE(SUM(views), 0)` })
    .from(portfolios)
    .where(eq(portfolios.userId, session.user.id));

  // Get recent activity
  const recentCVs = await db
    .select()
    .from(cvs)
    .where(eq(cvs.userId, session.user.id))
    .orderBy(sql`created_at DESC`)
    .limit(5);

  // Get AI usage over time
  const aiUsageByDay = await db
    .select({
      date: sql<string>`DATE(created_at)`,
      count: sql<number>`COUNT(*)`,
    })
    .from(aiUsage)
    .where(
      and(
        eq(aiUsage.userId, session.user.id),
        gte(aiUsage.createdAt, thirtyDaysAgo)
      )
    )
    .groupBy(sql`DATE(created_at)`)
    .orderBy(sql`DATE(created_at)`);

  const stats = {
    cvs: cvsCount.count,
    coverLetters: coverLettersCount.count,
    portfolios: portfoliosCount.count,
    aiUsage: aiUsageCount.count,
    portfolioViews: portfolioViewsResult.totalViews,
  };

  return (
    <AnalyticsDashboard
      stats={stats}
      recentActivity={recentCVs}
      aiUsageByDay={aiUsageByDay}
    />
  );
}
