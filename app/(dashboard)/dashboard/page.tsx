// app/(dashboard)/dashboard/page.tsx
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { getUserTier } from "@/lib/subscription";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { cvs, coverLetters, aiUsage, portfolios } from "@/lib/db/schema";
import { eq, count, desc } from "drizzle-orm";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { RecentCVs } from "@/components/dashboard/RecentCVs";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";

export const metadata: Metadata = {
  title: "Dashboard | CVCraft",
};

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const userTier = await getUserTier(session.user.id);

  // Fetch user stats
  const [cvsCount] = await db
    .select({ count: count() })
    .from(cvs)
    .where(eq(cvs.userId, session.user.id));

  const [coverLettersCount] = await db
    .select({ count: count() })
    .from(coverLetters)
    .where(eq(coverLetters.userId, session.user.id));

  const [aiUsageCount] = await db
    .select({ count: count() })
    .from(aiUsage)
    .where(eq(aiUsage.userId, session.user.id));

  // Fetch recent CVs
  const recentCVs = await db
    .select()
    .from(cvs)
    .where(eq(cvs.userId, session.user.id))
    .orderBy(desc(cvs.updatedAt))
    .limit(5);

  const [portfoliosCount] = await db
    .select({ count: count() })
    .from(portfolios)
    .where(eq(portfolios.userId, session.user.id));

  const stats = {
    cvs: cvsCount.count,
    coverLetters: coverLettersCount.count,
    aiUsage: aiUsageCount.count,
    portfolios: portfoliosCount.count,
  };

  // Real activity, derived from the user's own CVs. This used to be a
  // hardcoded list ("Enhanced 3 bullet points", "For Safaricom application")
  // shown to every user regardless of what they had actually done.
  const activities = recentCVs.map((cv) => ({
    id: cv.id,
    type: "cv_updated" as const,
    title: cv.createdAt.getTime() === cv.updatedAt.getTime() ? "CV created" : "CV updated",
    description: cv.title,
    timestamp: cv.updatedAt,
    icon: "fileText" as const,
    color: "text-blue-500",
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">
          Welcome back, {session.user.name?.split(" ")[0]}!
        </h1>
        <p className="text-muted-foreground mt-2">
          Here&apos;s what&apos;s happening with your job search
        </p>
      </div>

      <StatsCards stats={stats} userTier={userTier} />

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <QuickActions />
          <RecentCVs cvs={recentCVs} />
        </div>

        <div className="space-y-8">
          <ActivityFeed activities={activities} />
        </div>
      </div>
    </div>
  );
}
