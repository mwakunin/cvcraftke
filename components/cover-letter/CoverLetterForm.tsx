// components/cover-letter/CoverLetterForm.tsx
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AILoadingAnimation } from "@/components/ui/AILoadingAnimation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { COVER_LETTER_TONES, type CoverLetterTone } from "@/lib/cover-letter";
import { messageOf, request, RequestError } from "@/lib/request";
import type { NewCoverLetter } from "@/lib/validations/cover-letter";

/** Radix's Select doesn't allow an empty value. */
const NO_CV = "none";

interface CoverLetterFormProps {
  cvs: { id: string; title: string }[];
  isPaid: boolean;
  /** Another letter's details, to write a different version of it. */
  initial?: Partial<NewCoverLetter>;
}

export function CoverLetterForm({ cvs, isPaid, initial }: CoverLetterFormProps) {
  const router = useRouter();
  const [isWriting, setIsWriting] = useState(false);
  const [form, setForm] = useState<NewCoverLetter>({
    cvId: cvs[0]?.id ?? null,
    jobTitle: "",
    companyName: "",
    hiringManagerName: "",
    jobDescription: "",
    tone: "professional",
    includeContactInfo: true,
    ...initial,
  });
  const set = (changes: Partial<NewCoverLetter>) =>
    setForm((current) => ({ ...current, ...changes }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsWriting(true);
    try {
      const { id } = await request<{ id: string }>("/api/cover-letter", {
        body: form,
      });
      router.push(`/dashboard/cover-letters/${id}`);
    } catch (error) {
      const canUpgrade = error instanceof RequestError && error.status === 403;
      toast.error(
        messageOf(error),
        canUpgrade
          ? {
              action: {
                label: "See plans",
                onClick: () => router.push("/dashboard/subscription"),
              },
            }
          : undefined
      );
      setIsWriting(false);
    }
  };

  if (isWriting) {
    return (
      <Card>
        <CardContent className="p-8" role="status">
          <AILoadingAnimation message="Writing your letter. This can take half a minute." />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="jobTitle">Job title</Label>
              <Input
                id="jobTitle"
                required
                maxLength={120}
                placeholder="Senior Accountant"
                value={form.jobTitle}
                onChange={(e) => set({ jobTitle: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="companyName">Company</Label>
              <Input
                id="companyName"
                required
                maxLength={120}
                placeholder="Safaricom PLC"
                value={form.companyName}
                onChange={(e) => set({ companyName: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="jobDescription">Job description (optional)</Label>
            <Textarea
              id="jobDescription"
              rows={8}
              maxLength={10_000}
              placeholder="Paste the advert here"
              value={form.jobDescription ?? ""}
              onChange={(e) => set({ jobDescription: e.target.value })}
            />
            <p className="text-sm text-muted-foreground">
              With the advert, the letter can answer what the employer asked for.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="hiringManagerName">
              Who will read it (optional)
            </Label>
            <Input
              id="hiringManagerName"
              maxLength={120}
              placeholder="Ms Achieng"
              value={form.hiringManagerName ?? ""}
              onChange={(e) => set({ hiringManagerName: e.target.value })}
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="cvId">Your CV</Label>
              <Select
                value={form.cvId ?? NO_CV}
                onValueChange={(value) =>
                  set({ cvId: value === NO_CV ? null : value })
                }
              >
                <SelectTrigger id="cvId" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {cvs.map((cv) => (
                    <SelectItem key={cv.id} value={cv.id}>
                      {cv.title}
                    </SelectItem>
                  ))}
                  <SelectItem value={NO_CV}>Don&apos;t use a CV</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="tone">Tone</Label>
              <Select
                value={form.tone}
                onValueChange={(tone) => set({ tone: tone as CoverLetterTone })}
              >
                <SelectTrigger id="tone" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COVER_LETTER_TONES.map(({ id, label, hint }) => (
                    <SelectItem key={id} value={id}>
                      {label}: {hint.toLowerCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {form.cvId ? (
            <div className="flex items-center gap-2">
              <Checkbox
                id="includeContactInfo"
                checked={form.includeContactInfo}
                onCheckedChange={(checked) =>
                  set({ includeContactInfo: checked === true })
                }
              />
              <Label htmlFor="includeContactInfo" className="font-normal">
                Put my contact details at the top
              </Label>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Without a CV, the letter will have gaps in [square brackets] for
              you to fill in.
            </p>
          )}

          <Button type="submit" size="lg" className="w-full">
            Write my letter
          </Button>

          {!isPaid && (
            <p className="text-sm text-muted-foreground">
              The free plan includes 1 cover letter a week.{" "}
              <Link
                href="/dashboard/subscription"
                className="text-primary underline-offset-4 hover:underline"
              >
                Upgrade for unlimited letters
              </Link>
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
