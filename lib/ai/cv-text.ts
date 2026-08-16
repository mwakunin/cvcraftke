// lib/ai/cv-text.ts
import type { cvs } from "@/lib/db/schema";

type Cv = typeof cvs.$inferSelect;

/**
 * Flatten a stored CV into the plain text the ATS prompt expects.
 *
 * Deliberately mirrors what actually reaches the PDF, so the score reflects the
 * document a recruiter's ATS would parse rather than the raw database row.
 */
export function cvToPlainText(cv: Cv): string {
  const lines: string[] = [];

  const info = cv.personalInfo;
  lines.push(info.fullName);
  lines.push(
    [info.email, info.phone, info.location].filter(Boolean).join(" | ")
  );

  const links = [info.linkedIn, info.website, info.github].filter(Boolean);
  if (links.length) lines.push(links.join(" | "));

  if (cv.summary) {
    lines.push("", "PROFESSIONAL SUMMARY", cv.summary);
  }

  if (cv.experience?.length) {
    lines.push("", "WORK EXPERIENCE");
    for (const job of cv.experience) {
      lines.push(
        `${job.position} — ${job.company}${job.location ? `, ${job.location}` : ""}`
      );
      lines.push(`${job.startDate} - ${job.current ? "Present" : job.endDate ?? ""}`);
      if (job.description) lines.push(job.description);
      for (const achievement of job.achievements ?? []) {
        lines.push(`- ${achievement}`);
      }
      lines.push("");
    }
  }

  if (cv.education?.length) {
    lines.push("", "EDUCATION");
    for (const edu of cv.education) {
      lines.push(`${edu.degree} in ${edu.field} — ${edu.institution}`);
      lines.push(`${edu.startDate} - ${edu.endDate ?? ""}${edu.grade ? ` | ${edu.grade}` : ""}`);
    }
  }

  if (cv.skills) {
    lines.push("", "SKILLS");
    if (cv.skills.technical?.length) {
      lines.push(`Technical: ${cv.skills.technical.join(", ")}`);
    }
    if (cv.skills.soft?.length) {
      lines.push(`Soft: ${cv.skills.soft.join(", ")}`);
    }
    if (cv.skills.languages?.length) {
      lines.push(
        `Languages: ${cv.skills.languages
          .map((l) => `${l.language} (${l.proficiency})`)
          .join(", ")}`
      );
    }
  }

  if (cv.certifications?.length) {
    lines.push("", "CERTIFICATIONS");
    for (const cert of cv.certifications) {
      lines.push(`${cert.name} — ${cert.issuer} (${cert.date})`);
    }
  }

  if (cv.projects?.length) {
    lines.push("", "PROJECTS");
    for (const project of cv.projects) {
      lines.push(`${project.name}: ${project.description}`);
      if (project.technologies?.length) {
        lines.push(`Technologies: ${project.technologies.join(", ")}`);
      }
    }
  }

  return lines.join("\n").trim();
}
