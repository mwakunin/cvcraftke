// app/(dashboard)/dashboard/portfolios/new/page.tsx
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { cvs } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { PortfolioBuilder } from "@/components/portfolio/PortfolioBuilder";
import { suggestPortfolioName } from "@/lib/portfolio-url";
import { isPaidUser } from "@/lib/subscription";

export const metadata: Metadata = {
  title: "Create a portfolio",
};

export default async function NewPortfolioPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  if (!(await isPaidUser(session.user.id))) {
    redirect("/dashboard/subscription?upgrade=portfolio");
  }

  const userCVs = await db
    .select()
    .from(cvs)
    .where(eq(cvs.userId, session.user.id))
    .orderBy(desc(cvs.updatedAt));

  // A portfolio is drawn from a CV; the list page explains that.
  if (userCVs.length === 0) {
    redirect("/dashboard/portfolios");
  }

  return (
    <PortfolioBuilder
      userEmail={session.user.email}
      cvs={userCVs}
      suggestedName={suggestPortfolioName(session.user.name)}
    />
  );
}
