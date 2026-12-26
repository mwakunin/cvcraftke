// app/(dashboard)/dashboard/cvs/[id]/page.tsx
import { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { headers } from "next/headers";
import { and, eq } from "drizzle-orm";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { cvs } from "@/lib/db/schema";
import { formatSince } from "@/lib/kenyan-time";
import {
  countUnspentCvCredits,
  isCvUnlocked,
  isPaidUser,
} from "@/lib/subscription";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Icons } from "@/components/ui/icons";
import { CVPreview } from "@/components/cv-builder/CVPreview";
import { AtsPanel } from "@/components/cv/AtsPanel";
import { UnlockCvButton } from "@/components/cv/UnlockCvButton";

export const metadata: Metadata = {
  title: "CV",
};

export default async function CVDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    redirect("/login");
  }

  const { id } = await params;

  const [cv] = await db
    .select()
    .from(cvs)
    .where(and(eq(cvs.id, id), eq(cvs.userId, session.user.id)))
    .limit(1);

  if (!cv) notFound();

  const [isPaid, unlocked, credits] = await Promise.all([
    isPaidUser(session.user.id),
    isCvUnlocked(cv.id),
    countUnspentCvCredits(session.user.id),
  ]);

  const entitled = isPaid || unlocked;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="heading-page wrap-anywhere">{cv.title}</h1>
            {unlocked && (
              <Badge variant="secondary">
                <Icons.check className="mr-1 h-3 w-3" />
                Unlocked
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground mt-2">
            Edited {formatSince(cv.updatedAt)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href={`/dashboard/cvs/${cv.id}/edit`}>
            <Button variant="outline">
              <Icons.edit />
              Edit
            </Button>
          </Link>
          <a href={`/api/cv/${cv.id}/download`}>
            <Button>
              <Icons.download />
              Download PDF
            </Button>
          </a>
        </div>
      </div>

      {!entitled && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6">
            <p>
              This CV downloads with our watermark on it. Unlock it to take that
              off and use any design.
            </p>
            <UnlockCvButton cvId={cv.id} credits={credits} />
          </CardContent>
        </Card>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CVPreview
            data={cv}
            className="rounded-none border-0 shadow-sheet"
          />
        </div>

        <div className="space-y-6">
          <AtsPanel
            cvId={cv.id}
            initialScore={cv.atsScore}
            lastChecked={cv.atsLastChecked}
            entitled={entitled}
          />
        </div>
      </div>
    </div>
  );
}
