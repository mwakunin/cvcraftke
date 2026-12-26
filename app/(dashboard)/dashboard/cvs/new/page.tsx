// app/(dashboard)/dashboard/cvs/new/page.tsx
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { countUnspentCvCredits, getUserTier } from "@/lib/subscription";
import { headers } from "next/headers";
import { NewCv } from "@/components/cv-builder/NewCv";

export const metadata: Metadata = {
  title: "New CV",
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
    <NewCv
      name={session.user.name}
      email={session.user.email}
      userTier={userTier}
      cvCredits={cvCredits}
    />
  );
}
