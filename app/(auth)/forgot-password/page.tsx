import type { Metadata } from "next";
import Link from "next/link";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Get a link to choose a new CVCraft password.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthFrame
      title="Forgot your password?"
      intro="Enter your email and we’ll send you a link to choose a new one."
    >
      <ForgotPasswordForm />
      <Link href="/login" className="quiet-link self-start text-primary">
        Back to sign in
      </Link>
    </AuthFrame>
  );
}
