import type { Metadata } from "next";
import Link from "next/link";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { LoginForm } from "@/components/auth/LoginForm";
import { returnTo } from "@/lib/auth/return-to";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your CVCraft account.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
}) {
  const { callbackUrl } = await searchParams;

  return (
    <AuthFrame
      title="Sign in"
      intro="Your CVs are where you left them."
      corner={
        <Link href="/register" className="quiet-link">
          Create account
        </Link>
      }
    >
      <LoginForm next={returnTo(callbackUrl)} />
      <p className="max-laptop:hidden">
        New here?{" "}
        <Link href="/register" className="font-semibold text-primary underline">
          Create an account
        </Link>
      </p>
    </AuthFrame>
  );
}
