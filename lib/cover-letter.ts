export const COVER_LETTER_TONES = [
  { id: "professional", label: "Professional", hint: "Formal but friendly" },
  { id: "enthusiastic", label: "Enthusiastic", hint: "Warm and energetic" },
  { id: "creative", label: "Creative", hint: "Shows some personality" },
  { id: "formal", label: "Formal", hint: "Traditional and reserved" },
] as const;

export type CoverLetterTone = (typeof COVER_LETTER_TONES)[number]["id"];

interface LetterParts {
  /** Who is applying. */
  name: string;
  /** Email, phone and town for the top of the letter. Empty leaves it off. */
  contacts: string[];
  recipient: string | null;
  companyName: string;
  jobTitle: string;
  /** The paragraphs the model wrote. */
  body: string;
  date?: Date;
}

/**
 * Put the letter around the paragraphs.
 *
 * The model used to write the whole page, and since it was never told the date
 * or the applicant's name it made them up or left "[Your Name]".
 */
export function composeLetter({
  name,
  contacts,
  recipient,
  companyName,
  jobTitle,
  body,
  date = new Date(),
}: LetterParts): string {
  return [
    contacts.length ? [name, ...contacts].join("\n") : "",
    date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Africa/Nairobi",
    }),
    [recipient, companyName].filter(Boolean).join("\n"),
    `Dear ${recipient || "Hiring Manager"},`,
    `RE: Application for the position of ${jobTitle}`,
    body.trim(),
    // "Sincerely" to a person you name, "faithfully" to one you don't.
    `Yours ${recipient ? "sincerely" : "faithfully"},`,
    name,
  ]
    .filter(Boolean)
    .join("\n\n");
}
