// components/cover-letter/CoverLetterEditor.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { messageOf, request } from "@/lib/request";

export function CoverLetterEditor({
  id,
  content,
}: {
  id: string;
  content: string;
}) {
  const router = useRouter();
  const [text, setText] = useState(content);
  const [saved, setSaved] = useState(content);
  const [busy, setBusy] = useState(false);
  const hasChanges = text !== saved;
  const url = `/api/cover-letter/${id}`;

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    try {
      await action();
    } catch (error) {
      toast.error(messageOf(error));
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    await request(url, { method: "PATCH", body: { content: text } });
    setSaved(text);
  };

  const handleSave = () =>
    run(async () => {
      await save();
      toast.success("Saved");
    });

  // The PDF is drawn from the saved letter, so what's on screen goes first.
  const handleDownload = () =>
    run(async () => {
      if (hasChanges) await save();
      const link = document.createElement("a");
      link.href = `${url}/download`;
      link.click();
    });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied");
    } catch {
      toast.error("Your browser blocked copying. Select the text instead.");
    }
  };

  const handleDelete = () =>
    run(async () => {
      await request(url, { method: "DELETE" });
      toast.success("Deleted");
      router.push("/dashboard/cover-letters");
      router.refresh();
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Button onClick={handleSave} disabled={busy || !hasChanges}>
          Save changes
        </Button>
        <Button variant="outline" onClick={handleDownload} disabled={busy}>
          Download PDF
        </Button>
        <Button variant="outline" onClick={handleCopy}>
          Copy
        </Button>
        <Button asChild variant="outline">
          <Link href={`/dashboard/cover-letters/new?from=${id}`}>
            Write another version
          </Link>
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" className="text-destructive" disabled={busy}>
              Delete
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this letter?</AlertDialogTitle>
              <AlertDialogDescription>
                It can&apos;t be brought back.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep it</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete}>
                Delete letter
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <Textarea
        aria-label="Letter"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={20_000}
        className="field-sizing-content min-h-[60vh] max-w-[80ch] bg-card p-6 leading-relaxed sm:p-10 md:text-base"
      />
    </div>
  );
}
