"use client";

import { useEffect, useRef, type ComponentProps } from "react";
import { useRouter } from "next/navigation";
import {
  readStartDraft,
  saveStartDraft,
  startDetailsFor,
} from "@/lib/start-details";
import { cn } from "@/lib/utils";

const LINE =
  "ph-no-capture block w-full bg-fill-in px-2 py-1 placeholder:text-[#5a5f45] placeholder:opacity-100";

/** The two lines of the sheet that are waiting to be filled in. */
export function StartFields({
  name,
  job,
  nameError,
}: {
  name: ComponentProps<"input">;
  job: ComponentProps<"input">;
  nameError?: string;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-col gap-[3px]">
        <label
          htmlFor="start-name"
          className="font-sans text-base font-medium text-foreground"
        >
          Your name
        </label>
        <input
          id="start-name"
          autoComplete="name"
          placeholder="Wanjirũ Achieng"
          maxLength={100}
          aria-invalid={Boolean(nameError)}
          aria-describedby={nameError ? "start-name-error" : undefined}
          {...name}
          className={cn(
            LINE,
            "text-[clamp(25px,7vw,34px)] leading-tight font-bold text-[#1d4ed8]"
          )}
        />
        {nameError && (
          <p
            id="start-name-error"
            className="font-sans text-sm text-destructive"
          >
            {nameError}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-[3px]">
        <label
          htmlFor="start-job"
          className="font-sans text-base font-medium text-foreground"
        >
          Your job, or the one you want
        </label>
        <input
          id="start-job"
          autoComplete="organization-title"
          placeholder="Operations Manager"
          maxLength={100}
          {...job}
          className={cn(LINE, "text-lg font-semibold text-[#374151]")}
        />
      </div>
    </div>
  );
}

/**
 * The two lines, ready to type on. What is typed waits in this browser for the
 * sign-up page, and then for the first CV.
 */
export function StartHere({
  next,
  person,
}: {
  /** Where pressing Enter on the last line goes. */
  next: string;
  /** Once somebody has signed in, whose lines these are. */
  person?: { name: string; email: string };
}) {
  const router = useRouter();
  const name = useRef<HTMLInputElement>(null);
  const job = useRef<HTMLInputElement>(null);
  const email = person?.email;

  const save = () =>
    saveStartDraft({
      name: name.current?.value ?? "",
      job: job.current?.value ?? "",
    });

  useEffect(() => {
    if (!name.current || !job.current) return;
    const lines = [name.current, job.current];

    // On a slow phone people type before this script arrives.
    if (lines.some((line) => line.value !== line.defaultValue)) {
      save();
    } else {
      const found = email ? startDetailsFor(email) : readStartDraft();
      if (found.name) name.current.value = found.name;
      if (found.job) job.current.value = found.job;
    }
  }, [email]);

  return (
    <StartFields
      name={{
        ref: name,
        defaultValue: person?.name,
        onChange: save,
        enterKeyHint: "next",
        onKeyDown: (event) => {
          if (event.key === "Enter") job.current?.focus();
        },
      }}
      job={{
        ref: job,
        onChange: save,
        enterKeyHint: "go",
        onKeyDown: (event) => {
          if (event.key === "Enter") router.push(next);
        },
      }}
    />
  );
}
