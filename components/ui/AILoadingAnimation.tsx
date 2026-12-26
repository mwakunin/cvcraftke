import { Icons } from "@/components/ui/icons";

/** For answers that take several seconds. Read out, because nothing else moves. */
export function AILoadingAnimation({
  message = "Working on it. This can take several seconds.",
}: {
  message?: string;
}) {
  return (
    <p
      role="status"
      className="flex items-center justify-center gap-3 py-8 font-medium"
    >
      <Icons.spinner className="size-5 shrink-0 animate-spin text-primary" />
      {message}
    </p>
  );
}
