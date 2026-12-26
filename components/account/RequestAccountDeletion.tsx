// components/account/RequestAccountDeletion.tsx
"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";

/** Asks for the confirmation email. Nothing is deleted from here. */
export function RequestAccountDeletion({ email }: { email: string }) {
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleClick = async () => {
    setIsSending(true);
    setIsSent(false);
    const { error } = await authClient.deleteUser();
    if (error) {
      toast.error("Couldn't send the email. Try again in a few minutes.");
    } else {
      setIsSent(true);
    }
    setIsSending(false);
  };

  return (
    <div className="space-y-3">
      <Button
        variant="destructive"
        className="h-auto min-h-9 whitespace-normal"
        onClick={handleClick}
        disabled={isSending}
      >
        {isSent
          ? "Send the link again"
          : "Email me a link to delete my account"}
      </Button>
      {/* Better Auth doesn't say when an email fails, so leave a way to retry. */}
      <p role="status" className="text-sm">
        {isSent &&
          `We've emailed a link to ${email}. Your account stays as it is until you open it and confirm. If it isn't there in a few minutes, look in your spam folder or send it again.`}
      </p>
    </div>
  );
}
