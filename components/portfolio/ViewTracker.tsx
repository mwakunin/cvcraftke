"use client";

import { useEffect, useRef } from "react";

/**
 * Counts a visit from the visitor's browser. Doing it while rendering the page
 * would count crawlers and link previews, and couldn't see the referrer.
 */
export function ViewTracker({ portfolioId }: { portfolioId: string }) {
  const counted = useRef(false);

  useEffect(() => {
    if (counted.current) return;
    counted.current = true;

    fetch(`/api/portfolio/${portfolioId}/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ referrer: document.referrer || undefined }),
      keepalive: true,
    }).catch(() => {
      // A missed count is not the visitor's problem.
    });
  }, [portfolioId]);

  return null;
}
