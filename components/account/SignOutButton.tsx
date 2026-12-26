"use client";

import { Button } from "@/components/ui/button";
import { handleSignOut } from "@/lib/auth/client";

export function SignOutButton() {
  return (
    <Button variant="outline" onClick={handleSignOut}>
      Sign out
    </Button>
  );
}
