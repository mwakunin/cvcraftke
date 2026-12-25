// app/(dashboard)/dashboard/portfolios/new/page.tsx
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { cvs } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { PortfolioBuilder } from "@/components/portfolio/PortfolioBuilder";
import { isPaidUser } from "@/lib/subscription";

export const metadata: Metadata = {
  title: "Create Portfolio Website | CVCraft",
};

export default async function NewPortfolioPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  // Check if premium user
  if (!(await isPaidUser(session.user.id))) {
    redirect("/dashboard/subscription?upgrade=portfolio");
  }

  // Get user's CVs
  const userCVs = await db
    .select()
    .from(cvs)
    .where(eq(cvs.userId, session.user.id))
    .orderBy(desc(cvs.updatedAt));

  if (userCVs.length === 0) {
    redirect("/dashboard/cvs/new?next=portfolio");
  }

  return (
    <div className="h-full">
      <PortfolioBuilder
        userId={session.user.id}
        userEmail={session.user.email}
        cvs={userCVs}
      />
    </div>
  );
}
