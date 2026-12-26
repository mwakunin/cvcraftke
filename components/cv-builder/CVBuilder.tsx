// components/cv-builder/CVBuilder.tsx
"use client";

import { useState } from "react";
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

interface CVBuilderProps {
  userId: string;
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
}

const STEPS = [
  { id: 1, name: "Template", description: "Choose your design" },
  { id: 2, name: "Personal Info", description: "Basic details" },
  { id: 3, name: "Summary", description: "Professional summary" },
  { id: 4, name: "Experience", description: "Work history" },
  { id: 5, name: "Education", description: "Academic background" },
  { id: 6, name: "Skills", description: "Your expertise" },
  { id: 7, name: "Review", description: "Final touches" },
];

export function CVBuilder({
  userTier,
  cvId,
  initialData,
  isUnlocked = false,
  cvCredits = 0,
}: CVBuilderProps) {
  const router = useRouter();
  const isEditing = Boolean(cvId);
  const [currentStep, setCurrentStep] = useState(1);
  const [isSaving, setIsSaving] = useState(false);
  const [cvData, setCVData] = useState<Partial<CVFormData>>(
    initialData ?? {
      title: "My Professional CV",
      templateId: FREE_TEMPLATE_ID,
      accentColor: "#3b82f6",
    }
  );

  const handleNext = () => {
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleDataChange = (stepData: Partial<CVFormData>) => {
    setCVData({ ...cvData, ...stepData });
  };

  const handleSave = async () => {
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
        toast.success(isEditing ? "Changes saved" : "CV created");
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
    <div className="flex h-[calc(100vh-5rem)] gap-6">
      {/* Left side - Form steps */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto py-8">
          {/* Progress indicator */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-2xl font-bold">
                {STEPS[currentStep - 1].name}
              </h2>
              <span className="text-sm text-muted-foreground">
                Step {currentStep} of {STEPS.length}
              </span>
            </div>
            <p className="text-muted-foreground mb-4">
              {STEPS[currentStep - 1].description}
            </p>

            {/* Progress bar */}
            <div className="relative h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="absolute top-0 left-0 h-full bg-primary transition-all duration-300"
                style={{ width: `${(currentStep / STEPS.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Step content */}
          <CVBuilderSteps
            currentStep={currentStep}
            data={cvData}
            onChange={handleDataChange}
            userTier={isUnlocked ? "unlocked" : userTier}
            cvCredits={cvCredits}
          />

          {/* Navigation buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 1}
            >
              <Icons.chevronLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => handleSave()}
                disabled={isSaving}
              >
                Save Draft
              </Button>

              {currentStep === STEPS.length ? (
                <Button onClick={() => handleSave()} disabled={isSaving}>
                  {isSaving && (
                    <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Publish CV
                </Button>
              ) : (
                <Button onClick={handleNext}>
                  Next
                  <Icons.arrowRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Live preview */}
      <div className="hidden lg:block w-[400px] border-l bg-muted/30">
        <div className="sticky top-0 p-6 h-[calc(100vh-5rem)] overflow-y-auto">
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
