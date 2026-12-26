"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** A labelled input, with what went wrong tied to it for screen readers. */
export function Field({
  id,
  label,
  hint,
  error,
  beside,
  type,
  ...input
}: ComponentProps<"input"> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  /** At the far end of the label's line. */
  beside?: ReactNode;
}) {
  const [shown, setShown] = useState(false);
  const secret = type === "password";
  const describedBy =
    [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ") ||
    undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-4">
        <Label htmlFor={id}>{label}</Label>
        {beside}
      </div>
      <div className="relative">
        <Input
          id={id}
          type={secret && shown ? "text" : type}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={secret ? "h-13 pr-20" : "h-13"}
          {...input}
        />
        {secret && (
          <button
            type="button"
            aria-label={shown ? "Hide password" : "Show password"}
            className="absolute top-1 right-1 min-h-11 rounded-md px-3.5 font-bold text-primary hover:text-foreground"
            onClick={() => setShown(!shown)}
          >
            {shown ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

/** Says what `strongPassword` in lib/validations/auth.ts checks. */
export const PASSWORD_HINT =
  "8 characters or more, with a capital, a small letter, a number, and a symbol.";
