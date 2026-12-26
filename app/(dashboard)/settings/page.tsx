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
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Settings",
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
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account security and preferences
        </p>
      </div>

      <Separator />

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
                   <svg className="h-5 w-5" viewBox="0 0 24 24">
  <path
    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    fill="#4285F4"
  />
  <path
    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    fill="#34A853"
  />
  <path
    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    fill="#FBBC05"
  />
  <path
    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    fill="#EA4335"
  />
</svg>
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
              Removes your CVs, cover letters, and portfolio sites for good, with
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
