// app/(dashboard)/dashboard/cvs/[id]/edit/page.tsx
import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { headers } from "next/headers";
import { and, eq } from "drizzle-orm";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { cvs } from "@/lib/db/schema";
import { getUserTier, isCvUnlocked } from "@/lib/subscription";
import { CVBuilder } from "@/components/cv-builder/CVBuilder";
import type { CVFormData } from "@/lib/types/cv";

export const metadata: Metadata = {
  title: "Edit CV",
};

export default async function EditCVPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ step?: string | string[] }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    redirect("/login");
  }

  const [{ id }, { step }] = await Promise.all([params, searchParams]);

  const [cv] = await db
    .select()
    .from(cvs)
    .where(and(eq(cvs.id, id), eq(cvs.userId, session.user.id)))
    .limit(1);

  if (!cv) notFound();

  const [userTier, unlocked] = await Promise.all([
    getUserTier(session.user.id),
    isCvUnlocked(cv.id),
  ]);

  const initialData: Partial<CVFormData> = {
    title: cv.title,
    templateId: cv.templateId,
    accentColor: cv.accentColor,
    personalInfo: cv.personalInfo,
    summary: cv.summary ?? "",
    summaryEnhanced: cv.summaryEnhanced ?? undefined,
    experience: cv.experience ?? [],
    education: cv.education ?? [],
    skills: cv.skills ?? { technical: [], soft: [], languages: [] },
    certifications: cv.certifications ?? [],
    projects: cv.projects ?? [],
  };

  return (
    <CVBuilder
      userTier={userTier}
      cvId={cv.id}
      initialData={initialData}
      isUnlocked={unlocked}
      startStep={typeof step === "string" ? step : undefined}
    />
  );
}
