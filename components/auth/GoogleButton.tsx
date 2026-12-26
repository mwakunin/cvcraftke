"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { signInWithGoogle } from "@/lib/auth/client";

export function GoogleButton({ disabled }: { disabled?: boolean }) {
  const [leaving, setLeaving] = useState(false);

  return (
    <Button
      type="button"
      variant="outline"
      className="min-h-13 gap-3 font-bold [&_svg]:size-5"
      disabled={disabled || leaving}
      onClick={async () => {
        setLeaving(true);
        // On success the browser goes to Google. Otherwise, let them try again.
        if (!(await signInWithGoogle())) setLeaving(false);
      }}
    >
      <Icons.google />
      Continue with Google
    </Button>
  );
}
