import { z } from "zod";
import { COVER_LETTER_TONES } from "@/lib/cover-letter";
import { optionalText, requiredText } from "./text";

export const newCoverLetterSchema = z.strictObject({
  /** Null writes a letter with gaps to fill in, as there is nothing to go on. */
  cvId: z.uuid("Choose a CV").nullable(),
  jobTitle: requiredText(120, "job title"),
  companyName: requiredText(120, "company name"),
  hiringManagerName: optionalText(120, "hiring manager's name"),
  jobDescription: optionalText(10_000, "job description"),
  tone: z.enum(COVER_LETTER_TONES.map((tone) => tone.id)),
  includeContactInfo: z.boolean(),
});

export type NewCoverLetter = z.input<typeof newCoverLetterSchema>;

export const coverLetterUpdateSchema = z.strictObject({
  content: requiredText(20_000, "letter's text"),
});
