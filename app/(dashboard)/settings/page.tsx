// app/(dashboard)/settings/page.tsx
import { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { RequestAccountDeletion } from "@/components/account/RequestAccountDeletion";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { accounts } from "@/lib/db/schema";
import { ChangePasswordForm } from "@/components/profile/ChangePasswordForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icons } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Sign-in and security",
  description: "Manage your account settings",
};

export default async function SettingsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const logins = await db
    .select({ provider: accounts.providerId })
    .from(accounts)
    .where(eq(accounts.userId, session.user.id));
  const hasLogin = (provider: string) =>
    logins.some((login) => login.provider === provider);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="heading-page">Sign-in and security</h1>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Account Status</CardTitle>
            <CardDescription>
              Your account status and verification
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-medium">Email Verification</p>
                <p className="text-sm text-muted-foreground wrap-anywhere">
                  {session.user.email}
                </p>
              </div>
              {session.user.emailVerified ? (
                <Badge className="shrink-0">Verified</Badge>
              ) : (
                <Badge variant="destructive" className="shrink-0">
                  Not Verified
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Password</CardTitle>
            <CardDescription>
              {hasLogin("credential")
                ? "Changing it signs you out everywhere else"
                : "You sign in with Google, so you don't have one"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {hasLogin("credential") ? (
              <ChangePasswordForm />
            ) : (
              <Button asChild variant="outline">
                <Link href="/forgot-password">Set a password by email</Link>
              </Button>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Google sign-in</CardTitle>
            <CardDescription>
              Signing in with a Google account that has this email address
              connects it
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="w-10 h-10 shrink-0 bg-muted rounded-full flex items-center justify-center">
                    <Icons.google className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium">Google</p>
                    <p className="text-sm text-muted-foreground wrap-anywhere">
                      {session.user.email}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={hasLogin("google") ? "default" : "secondary"}
                  className="shrink-0"
                >
                  {hasLogin("google") ? "Connected" : "Not connected"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-destructive">
          <CardHeader>
            <CardTitle>Delete account</CardTitle>
            <CardDescription>
              Removes your CVs, cover letters, and websites for good, with
              any Premium time or CV unlocks you have left
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RequestAccountDeletion email={session.user.email} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
