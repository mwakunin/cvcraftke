// app/(dashboard)/dashboard/cvs/new/page.tsx
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { countUnspentCvCredits, getUserTier } from "@/lib/subscription";
import { headers } from "next/headers";
import { CVBuilder } from "@/components/cv-builder/CVBuilder";

export const metadata: Metadata = {
  title: "Create New CV | CVCraft",
};

export default async function NewCVPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const [userTier, cvCredits] = await Promise.all([
    getUserTier(session.user.id),
    countUnspentCvCredits(session.user.id),
  ]);

  return (
    <div className="h-full">
      <CVBuilder
        userId={session.user.id}
        userTier={userTier}
        cvCredits={cvCredits}
      />
    </div>
  );
}
