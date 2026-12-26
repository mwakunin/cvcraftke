"use client";

import { useSyncExternalStore } from "react";
import { CVBuilder } from "./CVBuilder";
import { startDetailsFor, type StartDetails } from "@/lib/start-details";

const neverChanges = () => () => {};

/** The wizard, with what the person has already told us filled in. */
export function NewCv({
  name,
  email,
  ...rest
}: {
  name: string;
  email: string;
  userTier: string;
  cvCredits: number;
}) {
  // Kept in the browser, so the server can't draw it. A string, because React
  // compares what this returns, and a new object each time never matches.
  const stored = useSyncExternalStore(
    neverChanges,
    () => JSON.stringify(startDetailsFor(email)),
    () => ""
  );
  const details: StartDetails | null = stored ? JSON.parse(stored) : null;
  const job = details?.job.trim();

  return (
    <CVBuilder
      // Its first values are its only ones: start again once they are known.
      key={details ? "ready" : "waiting"}
      initialData={{
        ...(job && { title: job }),
        personalInfo: {
          fullName: details?.name.trim() || name,
          headline: job ?? "",
          email,
          phone: "",
          location: "",
        },
      }}
      {...rest}
    />
  );
}
