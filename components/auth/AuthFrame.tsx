import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { SampleSheet } from "@/components/start/SampleSheet";
import { cn } from "@/lib/utils";

/**
 * Every page about getting into an account: the CV on a yellow desk, and beside
 * it the one thing to do. On a phone the CV is only shown when it has lines to
 * fill in (`fields`), so that signing in starts at the top of the screen.
 */
export function AuthFrame({
  title,
  intro,
  fields,
  corner,
  children,
}: {
  title: string;
  intro?: ReactNode;
  /** Replaces the top two lines of the CV. */
  fields?: ReactNode;
  /** The other way in. In the corner on a phone, under the form on a laptop. */
  corner?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] laptop:grid-cols-2 laptop:grid-rows-none">
      <div className="flex flex-col gap-3 bg-highlight px-5 laptop:gap-9 laptop:px-[clamp(32px,5vw,72px)]">
        <div className="flex min-h-16 items-center justify-between gap-4">
          <Logo />
          {corner && <div className="laptop:hidden">{corner}</div>}
        </div>
        <div
          aria-hidden={fields ? undefined : true}
          className={cn(
            "-mx-5 overflow-hidden px-5 laptop:min-h-0 laptop:max-h-none laptop:flex-[1_1_0px]",
            fields ? "max-h-[206px]" : "max-laptop:hidden"
          )}
        >
          <SampleSheet fields={fields} className="min-h-[1400px]" />
        </div>
      </div>
      <main className="px-5 pt-7 pb-8 laptop:flex laptop:items-center laptop:justify-center laptop:p-10">
        <div className="mx-auto flex w-full max-w-[420px] flex-col gap-5">
          <div className="flex flex-col gap-2.5">
            <h1 className="text-[clamp(34px,4vw,46px)] leading-none font-bold tracking-[-0.03em]">
              {title}
            </h1>
            {intro && <p className="text-muted-foreground">{intro}</p>}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
