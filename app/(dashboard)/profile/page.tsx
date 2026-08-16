// app/(dashboard)/profile/page.tsx
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import { UpdateProfileForm } from "@/components/profile/UpdateProfileForm";
import { UploadAvatar } from "@/components/profile/UploadAvatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "Profile | CVCraft",
  description: "Manage your profile",
};

export default async function ProfilePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
        <p className="text-muted-foreground">
          Manage your account settings and preferences
        </p>
      </div>

      <Separator />

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Profile Picture</CardTitle>
            <CardDescription>
              Update your profile picture. This will be visible to others.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <UploadAvatar user={session.user} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>
              Update your personal information. This information will be used across the platform.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <UpdateProfileForm user={session.user} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
