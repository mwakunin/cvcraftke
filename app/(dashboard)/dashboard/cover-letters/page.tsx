// app/(dashboard)/dashboard/cover-letters/page.tsx
import { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Icons } from "@/components/ui/icons";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { coverLetters } from "@/lib/db/schema";

export const metadata: Metadata = {
  title: "Cover letters",
};

export default async function CoverLettersPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const letters = await db
    .select({
      id: coverLetters.id,
      jobTitle: coverLetters.jobTitle,
      companyName: coverLetters.companyName,
      createdAt: coverLetters.createdAt,
    })
    .from(coverLetters)
    .where(eq(coverLetters.userId, session.user.id))
    .orderBy(desc(coverLetters.createdAt));

  const writeButton = (
    <Button asChild>
      <Link href="/dashboard/cover-letters/new">Write a letter</Link>
    </Button>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Cover letters</h1>
          <p className="mt-2 text-muted-foreground">
            One for each job, written from your CV
          </p>
        </div>
        {letters.length > 0 && writeButton}
      </div>

      {letters.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-16 text-center">
            <Icons.mail className="mb-4 h-10 w-10 text-muted-foreground" />
            <h2 className="text-lg font-semibold">No letters yet</h2>
            <p className="mt-2 mb-6 max-w-md text-muted-foreground">
              Give the job title and company, and paste the advert if you have
              it. You can edit the letter before you send it.
            </p>
            {writeButton}
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-4">
          {letters.map((letter) => (
            <li key={letter.id}>
              <Card>
                <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
                  <div className="min-w-0">
                    <Link
                      href={`/dashboard/cover-letters/${letter.id}`}
                      className="font-semibold [overflow-wrap:anywhere] hover:underline"
                    >
                      {letter.jobTitle}, {letter.companyName}
                    </Link>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Written{" "}
                      {letter.createdAt.toLocaleDateString("en-GB", {
                        dateStyle: "long",
                        timeZone: "Africa/Nairobi",
                      })}
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <Button asChild variant="outline">
                      <a href={`/api/cover-letter/${letter.id}/download`}>
                        Download PDF
                      </a>
                    </Button>
                    <Button asChild variant="outline">
                      <Link href={`/dashboard/cover-letters/${letter.id}`}>
                        Edit
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
