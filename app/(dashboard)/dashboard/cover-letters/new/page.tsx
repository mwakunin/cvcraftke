// app/(dashboard)/dashboard/cover-letters/new/page.tsx
import { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { CoverLetterForm } from "@/components/cover-letter/CoverLetterForm";
import { auth } from "@/lib/auth/auth";
import { COVER_LETTER_TONES } from "@/lib/cover-letter";
import { findCoverLetter } from "@/lib/cover-letter-access";
import { db } from "@/lib/db";
import { cvs } from "@/lib/db/schema";
import { isPaidUser } from "@/lib/subscription";

export const metadata: Metadata = {
  title: "Write a cover letter",
};

export default async function NewCoverLetterPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string | string[] }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const userId = session.user.id;

  const { from } = await searchParams;
  const [userCvs, isPaid, original] = await Promise.all([
    db
      .select({ id: cvs.id, title: cvs.title })
      .from(cvs)
      .where(eq(cvs.userId, userId))
      .orderBy(desc(cvs.updatedAt)),
    isPaidUser(userId),
    typeof from === "string" ? findCoverLetter(userId, from) : undefined,
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Write a cover letter</h1>
        <p className="mt-2 text-muted-foreground">
          Tell us about the job. You can edit the letter afterwards.
        </p>
      </div>

      <CoverLetterForm
        cvs={userCvs}
        isPaid={isPaid}
        initial={
          original && {
            cvId: original.cvId,
            jobTitle: original.jobTitle,
            companyName: original.companyName,
            hiringManagerName: original.hiringManagerName,
            jobDescription: original.jobDescription,
            tone:
              COVER_LETTER_TONES.find(({ id }) => id === original.tone)?.id ??
              "professional",
          }
        }
      />
    </div>
  );
}
