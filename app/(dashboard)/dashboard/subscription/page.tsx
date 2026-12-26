// app/(dashboard)/dashboard/subscription/page.tsx
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { formatDay } from "@/lib/kenyan-time";
import { countUnspentCvCredits, getPlan } from "@/lib/subscription";
import { UpgradeForm } from "@/components/subscription/UpgradeForm";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Plan and payments",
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

  const [{ tier, endDate }, cvCredits, [profile]] = await Promise.all([
    getPlan(session.user.id),
    countUnspentCvCredits(session.user.id),
    db
      .select({ phone: users.phone })
      .from(users)
      .where(eq(users.id, session.user.id))
      .limit(1),
  ]);

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="heading-page">Plan and payments</h1>
        <p className="text-muted-foreground mt-2">
          Every design, no limits on AI help, and a website from your CV.
        </p>
      </div>

      {endDate && (
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">
              Your <span className="font-medium capitalize">{tier}</span> plan
              runs until{" "}
              <span className="font-medium text-foreground">
                {formatDay(endDate)}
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
