// app/(dashboard)/dashboard/portfolios/[id]/page.tsx
import { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { PortfolioBuilder } from "@/components/portfolio/PortfolioBuilder";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { cvs, portfolios } from "@/lib/db/schema";

export const metadata: Metadata = {
  title: "Edit portfolio",
};

export default async function EditPortfolioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const { id } = await params;
  const [[portfolio], userCVs] = await Promise.all([
    db
      .select()
      .from(portfolios)
      .where(
        and(eq(portfolios.id, id), eq(portfolios.userId, session.user.id))
      ),
    db
      .select()
      .from(cvs)
      .where(eq(cvs.userId, session.user.id))
      .orderBy(desc(cvs.updatedAt)),
  ]);
  // Deleting a CV deletes its website, and can land between these two queries.
  if (!portfolio || userCVs.length === 0) notFound();

  return (
    <PortfolioBuilder
      key={portfolio.id}
      userEmail={session.user.email}
      cvs={userCVs}
      portfolio={portfolio}
    />
  );
}
