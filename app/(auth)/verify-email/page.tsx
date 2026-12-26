// app/(auth)/verify-email/page.tsx
import { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Verify Email",
  description: "Verify your email address",
};

export default function VerifyEmailPage() {
  return (
    <div className="container flex h-screen flex-col items-center justify-center">
      <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[400px]">
        <div className="flex flex-col space-y-4 text-center">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
            <Mail className="h-8 w-8 text-primary" />
          </div>

          <h1 className="text-2xl font-semibold tracking-tight">
            Check your email
          </h1>

          <p className="text-sm text-muted-foreground">
            We&apos;ve sent a verification link to your email address. Please click
            the link to verify your account.
          </p>

          <div className="bg-muted p-4 rounded-lg">
            <p className="text-sm text-muted-foreground">
              Didn&apos;t receive the email?
            </p>
            <ul className="text-xs text-muted-foreground mt-2 space-y-1">
              <li>• Check your spam/junk folder</li>
              <li>• Make sure you entered the correct email</li>
              <li>• Wait a few minutes and check again</li>
              <li>• Still nothing? Sign in, and we&apos;ll send a new link</li>
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            <Button variant="outline" asChild>
              <Link href="/login">Back to sign in</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
