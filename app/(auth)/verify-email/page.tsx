import type { Metadata } from "next";
import Link from "next/link";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Check your email",
  description: "Open the link we sent to finish making your account.",
};

export default function VerifyEmailPage() {
  return (
    <AuthFrame
      title="Check your email"
      intro="We’ve sent you a link. Open it, then sign in, and your CV is ready to carry on with."
    >
      <Button size="lg" asChild>
        <Link href="/login">Sign in</Link>
      </Button>
      <div className="border-t pt-4 text-muted-foreground">
        <h2 className="font-bold text-foreground">Nothing there?</h2>
        <p>
          It can take a few minutes. Look in your spam folder too. Still
          nothing? Sign in with your password, and we’ll send a new link. If the
          address had a mistake in it,{" "}
          <Link href="/register" className="text-primary underline">
            sign up again
          </Link>{" "}
          with the right one.
        </p>
      </div>
    </AuthFrame>
  );
}
