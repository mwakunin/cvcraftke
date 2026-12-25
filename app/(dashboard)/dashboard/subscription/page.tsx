// app/(dashboard)/dashboard/subscription/page.tsx
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { and, desc, eq, inArray } from "drizzle-orm";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { subscriptions, users } from "@/lib/db/schema";
import { countUnspentCvCredits, getUserTier } from "@/lib/subscription";
import { UpgradeForm } from "@/components/subscription/UpgradeForm";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Subscription | CVCraft",
};

interface SubscriptionPageProps {
  searchParams: Promise<{ upgrade?: string }>;
}

export default async function SubscriptionPage({
  searchParams,
}: SubscriptionPageProps) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const { upgrade } = await searchParams;

  const [tier, cvCredits, [profile], [current]] = await Promise.all([
    getUserTier(session.user.id),
    countUnspentCvCredits(session.user.id),
    db
      .select({ phone: users.phone })
      .from(users)
      .where(eq(users.id, session.user.id))
      .limit(1),
    db
      .select({ endDate: subscriptions.endDate })
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.userId, session.user.id),
          inArray(subscriptions.status, ["active", "trial"])
        )
      )
      .orderBy(desc(subscriptions.createdAt))
      .limit(1),
  ]);

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold">Subscription</h1>
        <p className="text-muted-foreground mt-2">
          Unlock every template, unlimited AI, and portfolio websites.
        </p>
      </div>

      {current?.endDate && tier !== "free" && (
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">
              Your <span className="font-medium capitalize">{tier}</span> plan
              runs until{" "}
              <span className="font-medium text-foreground">
                {current.endDate.toLocaleDateString("en-KE", {
                  dateStyle: "long",
                })}
              </span>
              .
            </p>
          </CardContent>
        </Card>
      )}

      <UpgradeForm
        currentTier={tier}
        defaultPhone={profile?.phone ?? ""}
        cvCredits={cvCredits}
        upgradeReason={upgrade}
      />
    </div>
  );
}
