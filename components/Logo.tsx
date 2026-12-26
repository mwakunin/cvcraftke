import Link from "next/link";
import { cn } from "@/lib/utils";

/** A sheet of paper with the first line written. Same drawing as app/icon.svg. */
export function Logo({
  href = "/",
  className,
}: {
  href?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="CVCraft, home"
      className={cn(
        "quiet-link gap-[9px] text-[22px] font-bold tracking-[-0.02em]",
        className
      )}
    >
      <svg aria-hidden="true" width="22" height="28" viewBox="0 0 22 28">
        <path
          d="M1 1h13l7 7v19H1z"
          fill="#fff"
          stroke="#131B3F"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M5 12h12" stroke="#1F3ED8" strokeWidth="3" />
        <path d="M5 17.5h12M5 22h8" stroke="#131B3F" strokeWidth="1.6" />
      </svg>
      <span>CVCraft</span>
    </Link>
  );
}
