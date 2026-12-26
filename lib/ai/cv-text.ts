import { buildCvDocument, type CvSource } from "@/lib/cv-document";
import { getTemplate } from "@/lib/templates";

/**
 * Flatten a stored CV into the plain text the ATS prompt expects.
 *
 * Built from the same content and in the same order as the PDF, so the score
 * reflects the document a recruiter's ATS would parse rather than the raw
 * database row.
 */
export function cvToPlainText(cv: CvSource): string {
  const { name, headline, contacts, links, sections } = buildCvDocument(cv);
  const { main, side } = getTemplate(cv.templateId ?? undefined).design;

  const lines = [name, headline, contacts.join(" | "), links.join(" | ")];

  for (const id of [...main, ...side]) {
    const section = sections[id];
    if (!section) continue;

    lines.push("", section.title.toUpperCase());
    if (section.text) lines.push(section.text);

    for (const entry of section.entries ?? []) {
      lines.push(
        [entry.heading, entry.detail].filter(Boolean).join(" — "),
        entry.dates,
        entry.text,
        ...entry.bullets.map((bullet) => `- ${bullet}`)
      );
    }

    for (const group of section.groups ?? []) {
      lines.push(
        `${group.label ? `${group.label}: ` : ""}${group.items.join(", ")}`
      );
    }
  }

  return lines
    .filter((line, index) => line || lines[index + 1])
    .join("\n")
    .trim();
}
