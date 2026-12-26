// components/cv-builder/CVBuilder.tsx
"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CVBuilderSteps } from "./CVBuilderSteps";
import { CVPreview } from "./CVPreview";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Icons } from "@/components/ui/icons";
import { toast } from "sonner";
import type { CVFormData } from "@/lib/types/cv";
import { FREE_TEMPLATE_ID } from "@/lib/plans";
import { forgetStartDetails } from "@/lib/start-details";
import { personalInfoSchema } from "@/lib/validations/cv";

interface CVBuilderProps {
  userTier: string;
  /** Present when editing — switches the save path from POST to PATCH. */
  cvId?: string;
  initialData?: Partial<CVFormData>;
  /** This CV was bought outright with a KES 200 unlock. */
  isUnlocked?: boolean;
  /**
   * Unspent single-CV unlocks. Creating a CV on a premium template spends one;
   * an existing CV is unlocked from its own page instead, so editing passes 0.
   */
  cvCredits?: number;
  /** Which step to open on, by its id. */
  startStep?: string;
}

/** lib/cv-progress.ts links to these by id. */
const STEPS = [
  { id: "template", name: "Template", description: "Choose your design" },
  { id: "personal", name: "Personal Info", description: "Basic details" },
  { id: "summary", name: "Summary", description: "Professional summary" },
  { id: "experience", name: "Experience", description: "Work history" },
  { id: "education", name: "Education", description: "Academic background" },
  { id: "skills", name: "Skills", description: "Your expertise" },
  { id: "review", name: "Review", description: "Final touches" },
] as const;

export type StepId = (typeof STEPS)[number]["id"];

const indexOf = (id: string | undefined) =>
  Math.max(0, STEPS.findIndex((step) => step.id === id));

export function CVBuilder({
  userTier,
  cvId,
  initialData,
  isUnlocked = false,
  cvCredits = 0,
  startStep,
}: CVBuilderProps) {
  const router = useRouter();
  const isEditing = Boolean(cvId);
  const [index, setIndex] = useState(() => indexOf(startStep));
  const [isSaving, setIsSaving] = useState(false);
  const [cvData, setCVData] = useState<Partial<CVFormData>>(
    () => ({
      title: "My CV",
      templateId: FREE_TEMPLATE_ID,
      accentColor: "#3b82f6",
      ...initialData,
    })
  );

  const heading = useRef<HTMLHeadingElement>(null);
  const step = STEPS[index];
  const isLastStep = index === STEPS.length - 1;

  /** Each step starts from its heading, wherever the last one was left. */
  const goTo = (next: number) => {
    setIndex(next);
    heading.current?.scrollIntoView();
    heading.current?.focus({ preventScroll: true });
  };

  const handleDataChange = (stepData: Partial<CVFormData>) => {
    setCVData({ ...cvData, ...stepData });
  };

  const handleSave = async () => {
    // The one part a CV can't be saved without.
    if (!personalInfoSchema.safeParse(cvData.personalInfo).success) {
      toast.error(
        "To save, add your name, email, phone number, and location first"
      );
      goTo(indexOf("personal"));
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch(isEditing ? `/api/cv/${cvId}` : "/api/cv", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cvData),
      });

      const body = await response.json().catch(() => ({}));

      if (response.ok) {
        const id = cvId ?? body.data?.id ?? body.id;
        toast.success(isEditing ? "Changes saved" : "CV saved");
        if (!isEditing) forgetStartDetails();
        router.push(`/dashboard/cvs/${id}`);
        router.refresh();
      } else {
        // Surface the real reason — a 403 here means the chosen template needs
        // a plan or an unlock, which is actionable.
        toast.error(body.error || "Failed to save CV");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    // On a phone the page itself scrolls. Beside the preview, each half does, in
    // what the header, its border, and the page's padding leave of the window.
    <div data-wizard className="flex gap-6 lg:h-[calc(100dvh-69px-3rem)]">
      {/* Left side - Form steps */}
      <div className="min-w-0 flex-1 lg:overflow-y-auto lg:px-1">
        <h1 className="sr-only">{isEditing ? "Edit CV" : "Create a CV"}</h1>
        <div className="max-w-3xl mx-auto lg:pt-2">
          {/* Progress indicator */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <h2
                ref={heading}
                tabIndex={-1}
                className="heading-block scroll-mt-6 outline-none"
              >
                {step.name}
              </h2>
              <span className="text-sm text-muted-foreground">
                Step {index + 1} of {STEPS.length}
              </span>
            </div>
            <p className="text-muted-foreground mb-4">
              {step.description}
            </p>

            {/* Progress bar */}
            <div className="relative h-2 bg-border rounded-full overflow-hidden">
              <div
                className="absolute top-0 left-0 h-full bg-primary transition-all duration-300"
                style={{ width: `${((index + 1) / STEPS.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Step content. The margins keep the field being typed in clear of
              the buttons below. */}
          <div className="[&_*]:scroll-my-24">
            <CVBuilderSteps
              step={step.id}
              data={cvData}
              onChange={handleDataChange}
              userTier={isUnlocked ? "unlocked" : userTier}
              cvCredits={cvCredits}
            />
          </div>

          {/* Always in reach, however long the step is */}
          <div className="sticky bottom-0 z-30 -mx-[clamp(1.25rem,5vw,3rem)] mt-8 flex gap-2 border-t bg-muted px-[clamp(1.25rem,5vw,3rem)] py-4 lg:-mx-1 lg:px-1">
            <Button
              variant="outline"
              aria-label="Previous"
              onClick={() => goTo(index - 1)}
              disabled={index === 0}
            >
              <Icons.chevronLeft />
              <span className="hidden sm:inline">Previous</span>
            </Button>

            {!isLastStep && (
              <Button
                variant="outline"
                className="sm:ml-auto"
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving && <Icons.spinner className="animate-spin" />}
                Save and exit
              </Button>
            )}

            {isLastStep ? (
              <Button
                className="flex-1 sm:ml-auto sm:flex-none"
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving && <Icons.spinner className="animate-spin" />}
                {isEditing ? "Save changes" : "Save CV"}
              </Button>
            ) : (
              <Button
                className="flex-1 sm:flex-none"
                onClick={() => goTo(index + 1)}
              >
                Next
                <Icons.arrowRight />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Right side - Live preview */}
      <div className="hidden lg:block w-[400px] border-l">
        <div className="h-full overflow-y-auto py-2 pr-1 pl-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">Live Preview</h3>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm" aria-label="Enlarge preview">
                  <Icons.maximize className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent className="max-h-[95vh] max-w-4xl overflow-y-auto">
                <DialogTitle>Preview</DialogTitle>
                <CVPreview data={cvData} />
              </DialogContent>
            </Dialog>
          </div>
          <CVPreview data={cvData} />
          <p className="mt-3 text-xs text-muted-foreground">
            A longer CV is split into A4 pages when you download it.
          </p>
        </div>
      </div>
    </div>
  );
}
