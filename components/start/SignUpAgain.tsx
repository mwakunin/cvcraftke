"use client";

import Link from "next/link";
import { resumeStartDetails } from "@/lib/start-details";

/** For a mistyped address: back to the sign-up page, with the name and job. */
export function SignUpAgain() {
  return (
    <Link
      href="/register"
      onClick={resumeStartDetails}
      className="text-primary underline"
    >
      sign up again
    </Link>
  );
}
