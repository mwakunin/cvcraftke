// components/account/RequestAccountDeletion.tsx
"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";

/** Asks for the confirmation email. Nothing is deleted from here. */
export function RequestAccountDeletion({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");

  const handleClick = async () => {
    setState("sending");
    const { error } = await authClient.deleteUser();
    if (error) {
      toast.error("Couldn't send the email. Try again in a few minutes.");
      setState("idle");
    } else {
      setState("sent");
    }
  };

  if (state === "sent") {
    return (
      <p role="status" className="text-sm">
        We&apos;ve emailed a link to {email}. Your account stays as it is until
        you open it and confirm.
      </p>
    );
  }

  return (
    <Button
      variant="destructive"
      className="h-auto min-h-9 whitespace-normal"
      onClick={handleClick}
      disabled={state === "sending"}
    >
      Email me a link to delete my account
    </Button>
  );
}
