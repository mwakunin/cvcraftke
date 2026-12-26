import type { CvSource } from "@/lib/cv-document";
import { personalInfoSchema } from "@/lib/validations/cv";

/**
 * What a CV needs before it is worth sending, in the order the wizard asks.
 * The dashboard and the wizard's last step both read this, so they can't
 * disagree about whether a CV is finished.
 */
export interface CvPart {
  /** The wizard step that fills it in: `/edit?step=education`. */
  step: string;
  /** Finishes "This CV needs …". */
  needs: string;
  action: string;
  advice: string;
}

const PARTS: (CvPart & { isDone: (cv: CvSource) => boolean })[] = [
  {
    step: "personal",
    needs: "your contact details",
    action: "Add contact details",
    advice:
      "Add your name, email, phone number, and location. You need these to save.",
    isDone: (cv) => personalInfoSchema.safeParse(cv.personalInfo).success,
  },
  {
    step: "summary",
    needs: "a summary",
    action: "Write summary",
    advice: "Write a professional summary",
    isDone: (cv) => Boolean(cv.summary?.trim()),
  },
  {
    step: "experience",
    needs: "your work experience",
    action: "Add experience",
    advice: "Add a job, an internship, or volunteer work",
    isDone: (cv) => Boolean(cv.experience?.length),
  },
  {
    step: "education",
    needs: "your education",
    action: "Add education",
    advice: "Add your education",
    isDone: (cv) => Boolean(cv.education?.length),
  },
  {
    step: "skills",
    needs: "your skills",
    action: "Add skills",
    advice: "Add at least 3 skills",
    isDone: (cv) =>
      (cv.skills?.technical?.length ?? 0) + (cv.skills?.soft?.length ?? 0) >= 3,
  },
];

export const PART_COUNT = PARTS.length;

/** Without their checks: a function can't be sent to the browser. */
export function missingParts(cv: CvSource): CvPart[] {
  return PARTS.filter((part) => !part.isDone(cv)).map(
    ({ step, needs, action, advice }) => ({ step, needs, action, advice })
  );
}
