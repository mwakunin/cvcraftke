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
import type { StepId } from "./CVBuilder";

interface CVBuilderStepsProps {
  step: StepId;
  data: Partial<CVFormData>;
  onChange: (data: Partial<CVFormData>) => void;
  userTier: string;
  cvCredits: number;
}

export function CVBuilderSteps({
  step,
  data,
  onChange,
  userTier,
  cvCredits,
}: CVBuilderStepsProps) {
  switch (step) {
    case "template":
      return (
        <TemplateStep
          data={data}
          onChange={onChange}
          userTier={userTier}
          cvCredits={cvCredits}
        />
      );
    case "personal":
      return <PersonalInfoStep data={data} onChange={onChange} />;
    case "summary":
      return <SummaryStep data={data} onChange={onChange} userTier={userTier} />;
    case "experience":
      return <ExperienceStep data={data} onChange={onChange} userTier={userTier} />;
    case "education":
      return <EducationStep data={data} onChange={onChange} />;
    case "skills":
      return <SkillsStep data={data} onChange={onChange} />;
    case "review":
      return <ReviewStep data={data} onChange={onChange} />;
  }
}
