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

/** The boxes that may hold something wrong, by the names beside them. */
const LABELS: Record<string, string> = {
  fullName: "Full Name",
  headline: "Your job",
  email: "Email",
  phone: "Phone",
  location: "Location",
  linkedIn: "LinkedIn",
  website: "Website/Portfolio",
  github: "GitHub",
};

/** A CV can't be saved until this is null. */
function contactAdvice({ personalInfo }: CvSource): string | null {
  const { error } = personalInfoSchema.safeParse(personalInfo ?? {});
  if (!error) return null;

  const { fullName, email, phone, location } = personalInfo ?? {};
  if (![fullName, email, phone, location].every((value) => value?.trim())) {
    return "Add your name, email, phone number, and location. You need these to save.";
  }
  const { path, message } = error.issues[0];
  return `${LABELS[String(path[0])]}: ${message}`;
}

/** `advice` is null once the part is done. */
const PARTS: (Omit<CvPart, "advice"> & {
  advice: (cv: CvSource) => string | null;
})[] = [
  {
    step: "personal",
    needs: "your contact details",
    action: "Add contact details",
    advice: contactAdvice,
  },
  {
    step: "summary",
    needs: "a summary",
    action: "Write summary",
    advice: (cv) => (cv.summary?.trim() ? null : "Write a professional summary"),
  },
  {
    step: "experience",
    needs: "your work experience",
    action: "Add experience",
    advice: (cv) =>
      cv.experience?.length ? null : "Add a job, an internship, or volunteer work",
  },
  {
    step: "education",
    needs: "your education",
    action: "Add education",
    advice: (cv) => (cv.education?.length ? null : "Add your education"),
  },
  {
    step: "skills",
    needs: "your skills",
    action: "Add skills",
    advice: (cv) =>
      (cv.skills?.technical?.length ?? 0) + (cv.skills?.soft?.length ?? 0) >= 3
        ? null
        : "Add at least 3 skills",
  },
];

export const PART_COUNT = PARTS.length;

export function missingParts(cv: CvSource): CvPart[] {
  return PARTS.flatMap((part) => {
    const advice = part.advice(cv);
    return advice ? [{ ...part, advice }] : [];
  });
}
