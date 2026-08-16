// components/cv/UnlockCvButton.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { toast } from "sonner";
import { PRODUCTS, formatKes } from "@/lib/plans";

interface UnlockCvButtonProps {
  cvId: string;
  /** Unspent credits the user already owns. */
  credits: number;
}

/**
 * Spends an existing KES 200 credit on this CV, or sends the user to buy one.
 * Unlocks are per-CV and permanent, so this is deliberately explicit rather
 * than something that happens silently on download.
 */
export function UnlockCvButton({ cvId, credits }: UnlockCvButtonProps) {
  const router = useRouter();
  const [spending, setSpending] = useState(false);

  if (credits === 0) {
    return (
      <Link href="/dashboard/subscription?upgrade=cv">
        <Button variant="outline" className="shrink-0">
          Unlock for KES {formatKes(PRODUCTS.single_cv.amountKes)}
        </Button>
      </Link>
    );
  }

  const handleUnlock = async () => {
    setSpending(true);

    try {
      const res = await fetch(`/api/cv/${cvId}/unlock`, { method: "POST" });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Could not unlock this CV.");
        return;
      }

      toast.success("CV unlocked — downloads are now watermark-free.");
      router.refresh();
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setSpending(false);
    }
  };

  return (
    <Button variant="outline" className="shrink-0" onClick={handleUnlock} disabled={spending}>
      {spending ? (
        <>
          <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
          Unlocking…
        </>
      ) : (
        <>Use 1 of your {credits} unlock{credits === 1 ? "" : "s"}</>
      )}
    </Button>
  );
}
