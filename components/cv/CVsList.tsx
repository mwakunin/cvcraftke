"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CVPreview } from "@/components/cv-builder/CVPreview";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icons } from "@/components/ui/icons";
import { Input } from "@/components/ui/input";
import type { CvPart } from "@/lib/cv-progress";
import type { cvs } from "@/lib/db/schema";
import { messageOf, request } from "@/lib/request";

export interface ListedCv {
  cv: typeof cvs.$inferSelect;
  /** "today", "3 December". Worked out on the server, on Kenyan time. */
  edited: string;
  /** Bought on its own, for good. */
  unlocked: boolean;
  watermarked: boolean;
  /** The first part still to fill in, if there is one. */
  next: CvPart | null;
}

/** Above this many it is quicker to type a name than to look for it. */
const SEARCH_FROM = 9;

export function CVsList({ items }: { items: ListedCv[] }) {
  const [query, setQuery] = useState("");
  const canSearch = items.length >= SEARCH_FROM;
  // Deleting a CV can take the box away while there is still a name in it.
  const wanted = canSearch ? query.trim().toLowerCase() : "";
  const shown = items.filter(({ cv }) =>
    cv.title.toLowerCase().includes(wanted)
  );

  return (
    <>
      {canSearch && (
        <Input
          type="search"
          aria-label="Find a CV by name"
          placeholder="Find a CV by name"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="max-w-sm"
        />
      )}
      {shown.length === 0 && <p>No CV has that name.</p>}
      <ul className="grid gap-x-8 gap-y-[26px] laptop:grid-cols-4">
        {shown.map((item) => (
          <li key={item.cv.id}>
            <CvCard {...item} />
          </li>
        ))}
        <li className="max-laptop:hidden">
          <Link
            href="/dashboard/cvs/new"
            className="flex aspect-[210/297] items-center justify-center border-2 border-dashed border-input font-bold hover:border-foreground hover:bg-background"
          >
            Start another CV
          </Link>
        </li>
      </ul>
    </>
  );
}

function CvCard({ cv, edited, unlocked, watermarked, next }: ListedCv) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isBusy, startWork] = useTransition();
  const edit = `/dashboard/cvs/${cv.id}/edit`;
  const download = `/api/cv/${cv.id}/download`;

  const run = (url: string, method: string, done: string) =>
    startWork(async () => {
      try {
        await request(url, { method });
        toast.success(done);
        router.refresh();
      } catch (error) {
        // Says when a copy needs its own unlock.
        toast.error(messageOf(error));
      }
    });

  return (
    <article className="grid grid-cols-[112px_minmax(0,1fr)] items-start gap-4 laptop:grid-cols-1 laptop:gap-[18px]">
      <Link
        href={`/dashboard/cvs/${cv.id}`}
        aria-label={`Open ${cv.title}`}
        className="relative block aspect-[210/297] overflow-hidden bg-white shadow-sheet"
      >
        <span aria-hidden="true" className="block">
          <CVPreview data={cv} className="rounded-none border-0 shadow-none" />
          {next && (
            <span className="absolute inset-x-0 bottom-0 block bg-highlight px-2 py-1.5 text-xs leading-tight font-semibold">
              {next.action}
            </span>
          )}
        </span>
      </Link>

      <div className="flex min-w-0 flex-col gap-2.5">
        <div>
          <div className="flex items-start justify-between gap-1">
            <h2 className="min-w-0 text-xl leading-tight font-bold tracking-[-0.01em] wrap-anywhere">
              {cv.title}
            </h2>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="-mt-2.5 -mr-2.5 shrink-0"
                  disabled={isBusy}
                  aria-label={`More for ${cv.title}`}
                >
                  {isBusy ? (
                    <Icons.spinner className="animate-spin" />
                  ) : (
                    <Icons.moreVertical className="rotate-90" />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {next && (
                  <DropdownMenuItem asChild>
                    <a href={download}>Download as it is</a>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onClick={() => run(`/api/cv/${cv.id}/duplicate`, "POST", "Copy made")}
                >
                  Make a copy
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => setIsDeleting(true)}
                >
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <p className="pt-[3px] text-[16px] text-muted-foreground">
            Edited {edited}
          </p>
          <p className="text-[16px]">
            {next
              ? "Not finished"
              : watermarked
                ? "Has our watermark"
                : "No watermark"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {next ? (
            <Button asChild>
              <Link href={`${edit}?step=${next.step}`} aria-label={`Continue: ${cv.title}`}>
                Continue
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild>
                <a href={download} aria-label={`Download: ${cv.title}`}>
                  Download
                </a>
              </Button>
              <Button asChild variant="outline">
                <Link href={edit} aria-label={`Edit: ${cv.title}`}>
                  Edit
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>

      <AlertDialog open={isDeleting} onOpenChange={setIsDeleting}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="wrap-anywhere">
              Delete “{cv.title}”?
            </AlertDialogTitle>
            <AlertDialogDescription>
              You can’t get it back.
              {unlocked && " The unlock you bought for it goes too."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => run(`/api/cv/${cv.id}`, "DELETE", "CV deleted")}
              className="bg-destructive text-destructive-foreground hover:bg-foreground"
            >
              Delete CV
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
  );
}
