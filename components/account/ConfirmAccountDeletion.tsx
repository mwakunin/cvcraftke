// components/account/ConfirmAccountDeletion.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";
import { forgetStartDetails } from "@/lib/start-details";

export function ConfirmAccountDeletion({ token }: { token: string }) {
  const [state, setState] = useState<"idle" | "deleting" | "deleted">("idle");

  const handleDelete = async () => {
    setState("deleting");
    const { error } = await authClient.deleteUser({ token });
    if (error) {
      toast.error(
        error.status === 404
          ? "This link has expired or belongs to another account. Ask for a new one in Settings."
          : "Couldn't delete your account. Try again in a few minutes."
      );
      setState("idle");
    } else {
      forgetStartDetails();
      setState("deleted");
    }
  };

  if (state === "deleted") {
    return (
      <p role="status">
        Your account has been deleted.{" "}
        {/* A full page load, so nothing of the old session is left on screen. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="text-primary underline underline-offset-4">
          Go to the home page
        </a>
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      <Button
        variant="destructive"
        onClick={handleDelete}
        disabled={state === "deleting"}
      >
        Delete my account
      </Button>
      <Button asChild variant="outline">
        <Link href="/dashboard">Keep my account</Link>
      </Button>
    </div>
  );
}
