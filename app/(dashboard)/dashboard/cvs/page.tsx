// app/(dashboard)/dashboard/cvs/page.tsx
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { cvs } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import Link from "next/link";
import { CVsList } from "@/components/cv/CVsList";

export const metadata: Metadata = {
  title: "My CVs | CVCraft",
};

export default async function CVsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const userCVs = await db
    .select()
    .from(cvs)
    .where(eq(cvs.userId, session.user.id))
    .orderBy(desc(cvs.updatedAt));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My CVs</h1>
          <p className="text-muted-foreground mt-2">
            Manage and edit your professional CVs
          </p>
        </div>

        <Link href="/dashboard/cvs/new">
          <Button>
            <Icons.plus className="mr-2 h-4 w-4" />
            Create New CV
          </Button>
        </Link>
      </div>

      <CVsList cvs={userCVs} />
    </div>
  );
}
