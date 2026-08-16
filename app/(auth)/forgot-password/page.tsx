// app/(auth)/forgot-password/page.tsx
import { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { ChevronLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Forgot Password | CVCraft",
  description: "Reset your CVCraft password",
};

export default function ForgotPasswordPage() {
  return (
    <div className="container flex h-screen flex-col items-center justify-center">
      <Link
        href="/login"
        className="absolute left-4 top-4 md:left-8 md:top-8 flex items-center text-sm"
      >
        <ChevronLeft  className="mr-2 h-4 w-4" />
        Back to sign in
      </Link>

      <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[400px]">
        <div className="flex flex-col space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Forgot your password?
          </h1>
          <p className="text-sm text-muted-foreground">
            Enter your email address and we&apos;ll send you a link to reset your password
          </p>
        </div>

        <ForgotPasswordForm />
      </div>
    </div>
  );
}
