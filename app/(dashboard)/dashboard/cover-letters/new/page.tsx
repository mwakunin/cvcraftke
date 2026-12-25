// app/(dashboard)/dashboard/cover-letters/new/page.tsx
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { getUserTier } from "@/lib/subscription";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { cvs } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { CoverLetterForm } from "@/components/cover-letter/CoverLetterForm";

export const metadata: Metadata = {
  title: "Generate Cover Letter | CVCraft",
};

export default async function NewCoverLetterPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const userTier = await getUserTier(session.user.id);

  // Get user's CVs for selection
  const userCVs = await db
    .select({
      id: cvs.id,
      title: cvs.title,
    })
    .from(cvs)
    .where(eq(cvs.userId, session.user.id))
    .orderBy(desc(cvs.updatedAt))
    .limit(10);

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Generate Cover Letter</h1>
        <p className="text-muted-foreground mt-2">
          Create a personalized cover letter tailored to your job application
        </p>
      </div>

      <CoverLetterForm
        userId={session.user.id}
        userCVs={userCVs}
        userTier={userTier}
      />
    </div>
  );
}
