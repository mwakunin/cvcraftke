import type { SectionId } from "@/lib/templates";
import type { CVFormData, Experience } from "@/lib/types/cv";
import { capitalise } from "@/lib/utils";

/**
 * What a CV says, separated from how a template draws it.
 *
 * The PDF, the on-screen preview, and the text sent to the ATS scanner are all
 * produced from this. A field added here reaches all three; a field handled in
 * only one of them is how the PDF came to leave out certifications, projects,
 * websites, and job descriptions.
 */

export interface CvEntry {
  heading: string;
  /** Employer, school, issuer. */
  detail: string;
  dates: string;
  text: string;
  bullets: string[];
}

export interface CvSection {
  id: SectionId;
  title: string;
  text?: string;
  entries?: CvEntry[];
  groups?: { label: string; items: string[] }[];
}

export interface CvDocument {
  name: string;
  /** The person's own line, or their current or most recent job title. */
  headline: string;
  contacts: string[];
  links: string[];
  /** Only sections that have something in them. */
  sections: Partial<Record<SectionId, CvSection>>;
}

/** The builder's partial form data, or a stored row with its nullable columns. */
export type CvSource = {
  [K in keyof CVFormData]?: CVFormData[K] | null;
};

const clean = (value: string | null | undefined) => value?.trim() ?? "";

const joined = (parts: (string | null | undefined)[], separator: string) =>
  parts.map(clean).filter(Boolean).join(separator);

/** "https://www.linkedin.com/in/wanjiku/" reads better without the wrapping. */
const readableUrl = (url: string | undefined) =>
  clean(url)
    .replace(/^https?:\/\/(www\.)?/i, "")
    .replace(/\/$/, "");

/** `2023-04` -> `Apr 2023`. Anything else, like a bare year, is left as typed. */
export function formatCvDate(date: string | null | undefined): string {
  const value = clean(date);
  if (!/^\d{4}-\d{2}(-\d{2})?$/.test(value)) return value;

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;

  return parsed.toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
    // "2023-04" parses as midnight UTC; a server west of there would say March.
    timeZone: "UTC",
  });
}

function dateRange(start: string, end: string | undefined, ongoing: boolean) {
  return joined(
    [formatCvDate(start), ongoing ? "Present" : formatCvDate(end)],
    " – "
  );
}

/** Jobs are listed in the order they were added, which may be oldest first. */
function latestJob(jobs: Experience[]): Experience | undefined {
  const ended = (job: Experience) => (job.current ? "9999" : clean(job.endDate));
  return [...jobs].sort(
    (a, b) =>
      ended(b).localeCompare(ended(a)) ||
      clean(b.startDate).localeCompare(clean(a.startDate))
  )[0];
}

export function buildCvDocument(cv: CvSource): CvDocument {
  const info = cv.personalInfo;
  const experience = cv.experience ?? [];
  const sections: CvDocument["sections"] = {};

  const add = (section: CvSection) => {
    if (section.text || section.entries?.length || section.groups?.length) {
      sections[section.id] = section;
    }
  };

  add({
    id: "summary",
    title: "Professional Summary",
    text: clean(cv.summary),
  });

  add({
    id: "experience",
    title: "Work Experience",
    entries: experience.map((job) => {
      const bullets = (job.achievements ?? []).map(clean).filter(Boolean);
      return {
        heading: clean(job.position),
        detail: joined([job.company, job.location], " • "),
        dates: dateRange(job.startDate, job.endDate, job.current),
        // The bullets are the description rewritten, so printing both would
        // say everything twice.
        text: bullets.length ? "" : clean(job.description),
        bullets,
      };
    }),
  });

  add({
    id: "education",
    title: "Education",
    entries: (cv.education ?? []).map((edu) => ({
      heading: joined([edu.degree, edu.field], " in "),
      detail: joined([edu.institution, edu.location], " • "),
      dates: dateRange(
        edu.startDate,
        edu.endDate,
        Boolean(clean(edu.startDate)) && !clean(edu.endDate)
      ),
      text: clean(edu.grade),
      bullets: (edu.achievements ?? []).map(clean).filter(Boolean),
    })),
  });

  add({
    id: "projects",
    title: "Projects",
    entries: (cv.projects ?? []).map((project) => ({
      heading: clean(project.name),
      detail: joined(
        [
          (project.technologies ?? []).map(clean).filter(Boolean).join(", "),
          readableUrl(project.url || project.github),
        ],
        " • "
      ),
      dates: "",
      text: clean(project.description),
      bullets: [],
    })),
  });

  add({
    id: "skills",
    title: "Skills",
    groups: [
      { label: "Technical", items: cv.skills?.technical ?? [] },
      { label: "Soft Skills", items: cv.skills?.soft ?? [] },
    ].filter((group) => group.items.length > 0),
  });

  const languages = cv.skills?.languages ?? [];
  add({
    id: "languages",
    title: "Languages",
    groups: languages.length
      ? [
          {
            label: "",
            items: languages.map(
              (entry) => `${entry.language} (${capitalise(entry.proficiency)})`
            ),
          },
        ]
      : [],
  });

  add({
    id: "certifications",
    title: "Certifications",
    entries: (cv.certifications ?? []).map((cert) => ({
      heading: clean(cert.name),
      detail: clean(cert.issuer),
      dates: joined(
        [
          formatCvDate(cert.date),
          cert.expiryDate ? `expires ${formatCvDate(cert.expiryDate)}` : "",
        ],
        ", "
      ),
      text: cert.credentialId ? `ID: ${clean(cert.credentialId)}` : "",
      bullets: [],
    })),
  });

  return {
    name: clean(info?.fullName),
    headline: clean(info?.headline) || clean(latestJob(experience)?.position),
    contacts: [info?.email, info?.phone, info?.location]
      .map(clean)
      .filter(Boolean),
    links: [info?.linkedIn, info?.website, info?.github]
      .map(readableUrl)
      .filter(Boolean),
    sections,
  };
}
