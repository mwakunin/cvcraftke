// app/(dashboard)/dashboard/cover-letters/[id]/page.tsx
import { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CoverLetterEditor } from "@/components/cover-letter/CoverLetterEditor";
import { auth } from "@/lib/auth/auth";
import { findCoverLetter } from "@/lib/cover-letter-access";

export const metadata: Metadata = {
  title: "Cover letter",
};

export default async function CoverLetterPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const { id } = await params;
  const letter = await findCoverLetter(session.user.id, id);
  if (!letter) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          href="/dashboard/cover-letters"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          All cover letters
        </Link>
        <h1 className="mt-2 text-3xl font-bold [overflow-wrap:anywhere]">
          {letter.jobTitle}, {letter.companyName}
        </h1>
        <p className="mt-2 text-muted-foreground">
          Read it through and make it yours before you send it.
        </p>
      </div>

      <CoverLetterEditor id={letter.id} content={letter.content} />
    </div>
  );
}
