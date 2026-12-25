// app/(dashboard)/dashboard/cvs/[id]/page.tsx
import { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { headers } from "next/headers";
import { and, eq } from "drizzle-orm";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { cvs } from "@/lib/db/schema";
import { isCvUnlocked, isPaidUser } from "@/lib/subscription";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Icons } from "@/components/ui/icons";
import { CVPreview } from "@/components/cv-builder/CVPreview";
import { AtsPanel } from "@/components/cv/AtsPanel";
import { UnlockCvButton } from "@/components/cv/UnlockCvButton";
import { countUnspentCvCredits } from "@/lib/subscription";

export const metadata: Metadata = {
  title: "CV | CVCraft",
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
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">{cv.title}</h1>
            {unlocked && (
              <Badge variant="secondary">
                <Icons.check className="mr-1 h-3 w-3" />
                Unlocked
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground mt-2">
            Updated{" "}
            {cv.updatedAt.toLocaleDateString("en-KE", { dateStyle: "long" })}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href={`/dashboard/cvs/${cv.id}/edit`}>
            <Button variant="outline">
              <Icons.edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </Link>
          <a href={`/api/cv/${cv.id}/download`}>
            <Button>
              <Icons.download className="mr-2 h-4 w-4" />
              Download PDF
            </Button>
          </a>
        </div>
      </div>

      {!entitled && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4">
            <p className="text-sm text-muted-foreground">
              This CV downloads with a watermark. Unlock it to remove the
              watermark and use any template.
            </p>
            <UnlockCvButton cvId={cv.id} credits={credits} />
          </CardContent>
        </Card>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CVPreview data={cv as never} />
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
