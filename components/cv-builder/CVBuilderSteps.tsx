// components/cv-builder/CVBuilderSteps.tsx
"use client";

import { TemplateStep } from "./steps/TemplateStep";
import { PersonalInfoStep } from "./steps/PersonalInfoStep";
import { SummaryStep } from "./steps/SummaryStep";
import { ExperienceStep } from "./steps/ExperienceStep";
import { EducationStep } from "./steps/EducationStep";
import { SkillsStep } from "./steps/SkillsStep";
import { ReviewStep } from "./steps/ReviewStep";
import type { CVFormData } from "@/lib/types/cv";

interface CVBuilderStepsProps {
  currentStep: number;
  data: Partial<CVFormData>;
  onChange: (data: Partial<CVFormData>) => void;
  userTier: string;
  cvCredits: number;
}

export function CVBuilderSteps({
  currentStep,
  data,
  onChange,
  userTier,
  cvCredits,
}: CVBuilderStepsProps) {
  switch (currentStep) {
    case 1:
      return (
        <TemplateStep
          data={data}
          onChange={onChange}
          userTier={userTier}
          cvCredits={cvCredits}
        />
      );
    case 2:
      return <PersonalInfoStep data={data} onChange={onChange} />;
    case 3:
      return <SummaryStep data={data} onChange={onChange} userTier={userTier} />;
    case 4:
      return <ExperienceStep data={data} onChange={onChange} userTier={userTier} />;
    case 5:
      return <EducationStep data={data} onChange={onChange} />;
    case 6:
      return <SkillsStep data={data} onChange={onChange} />;
    case 7:
      return <ReviewStep data={data} onChange={onChange} />;
    default:
      return null;
  }
}
