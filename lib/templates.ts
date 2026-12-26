import { FREE_TEMPLATE_ID } from "@/lib/plans";

/**
 * The template catalog — the single source of truth for what each CV design
 * looks like.
 *
 * The PDF renderer (lib/pdf/generator.tsx), the on-screen preview
 * (components/cv-builder/CVPreview.tsx), the landing page, and the database
 * seed all read from here, so a template can't look one way in the picker and
 * another in the download.
 *
 * To add one: add an entry, run `pnpm db:seed`, then `pnpm templates:preview`
 * to draw its picture for the picker.
 */

export type SectionId =
  | "summary"
  | "experience"
  | "education"
  | "projects"
  | "skills"
  | "languages"
  | "certifications";

/** A4 in points, shared by the PDF and the on-screen preview. */
export const PAGE = {
  width: 595.28,
  height: 841.89,
  margin: 40,
  /** Coloured column of the `sidebar` layout. */
  sidebar: 180,
  /** Second column of the `two-column` layout. */
  side: 165,
  /** Dates column when `dates` is `margin`. */
  dates: 92,
} as const;

/** Families bundled in lib/pdf/fonts. */
export type CvFont = "Inter" | "Poppins" | "Roboto Mono" | "Gelasio";

export interface TemplateDesign {
  layout: "single-column" | "two-column" | "sidebar";
  font: CvFont;
  /** Points, on an A4 page. */
  fontSize: number;
  lineHeight: number;
  sectionSpacing: number;
  /**
   * left/centered: name and contacts across the top. banner: the same on a
   * block of accent colour. sidebar: contacts move into the side column.
   */
  header: "left" | "centered" | "banner" | "sidebar";
  heading: "underline" | "hairline" | "bar" | "plain";
  headingCase: "upper" | "title";
  /** `margin` puts dates in their own column on the left. */
  dates: "right" | "margin";
  /** Whether the skills are drawn as separate chips or as running text. */
  skills: "chips" | "text";
  /** Reading order. A section in `side` goes in the second column. */
  main: SectionId[];
  side: SectionId[];
}

export interface CvTemplate {
  id: string;
  name: string;
  description: string;
  category: "professional" | "creative" | "tech" | "modern" | "academic";
  isPremium: boolean;
  design: TemplateDesign;
}

export const TEMPLATES: readonly CvTemplate[] = [
  {
    id: FREE_TEMPLATE_ID,
    name: "Classic Professional",
    description: "One clear column that suits any industry",
    category: "professional",
    isPremium: false,
    design: {
      layout: "single-column",
      font: "Inter",
      fontSize: 10,
      lineHeight: 1.45,
      sectionSpacing: 14,
      header: "left",
      heading: "underline",
      headingCase: "upper",
      dates: "right",
      skills: "text",
      main: [
        "summary",
        "experience",
        "education",
        "projects",
        "certifications",
        "skills",
        "languages",
      ],
      side: [],
    },
  },
  {
    id: "executive-bold",
    name: "Executive Bold",
    description: "A strong colour sidebar for senior positions",
    category: "professional",
    isPremium: true,
    design: {
      layout: "sidebar",
      font: "Inter",
      fontSize: 10,
      lineHeight: 1.5,
      sectionSpacing: 18,
      header: "sidebar",
      heading: "hairline",
      headingCase: "upper",
      dates: "right",
      skills: "text",
      main: ["summary", "experience", "education", "projects"],
      side: ["skills", "languages", "certifications"],
    },
  },
  {
    id: "creative-modern",
    name: "Creative Modern",
    description: "A colour banner and skill chips for creative work",
    category: "creative",
    isPremium: true,
    design: {
      layout: "two-column",
      font: "Poppins",
      fontSize: 9.5,
      lineHeight: 1.5,
      sectionSpacing: 16,
      header: "banner",
      heading: "bar",
      headingCase: "title",
      dates: "right",
      skills: "chips",
      main: ["summary", "experience", "projects"],
      side: ["skills", "education", "certifications", "languages"],
    },
  },
  {
    id: "tech-developer",
    name: "Tech Developer",
    description: "Monospaced, with skills and projects up front",
    category: "tech",
    isPremium: true,
    design: {
      layout: "two-column",
      font: "Roboto Mono",
      fontSize: 8.5,
      lineHeight: 1.5,
      sectionSpacing: 14,
      header: "left",
      heading: "plain",
      headingCase: "title",
      dates: "right",
      skills: "chips",
      main: ["summary", "projects", "experience"],
      side: ["skills", "education", "certifications", "languages"],
    },
  },
  {
    id: "minimalist-elegant",
    name: "Minimalist Elegant",
    description: "Centred and airy, so your experience does the talking",
    category: "modern",
    isPremium: true,
    design: {
      layout: "single-column",
      font: "Inter",
      fontSize: 9.5,
      lineHeight: 1.65,
      sectionSpacing: 22,
      header: "centered",
      heading: "plain",
      headingCase: "upper",
      dates: "margin",
      skills: "text",
      main: [
        "summary",
        "experience",
        "education",
        "projects",
        "skills",
        "languages",
        "certifications",
      ],
      side: [],
    },
  },
  {
    id: "academic-researcher",
    name: "Academic Researcher",
    description: "A serif layout that puts education first",
    category: "academic",
    isPremium: true,
    design: {
      layout: "single-column",
      font: "Gelasio",
      fontSize: 10.5,
      lineHeight: 1.45,
      sectionSpacing: 14,
      header: "centered",
      heading: "hairline",
      headingCase: "title",
      dates: "right",
      skills: "text",
      main: [
        "summary",
        "education",
        "experience",
        "projects",
        "certifications",
        "skills",
        "languages",
      ],
      side: [],
    },
  },
];

/** How many there are, as a sentence says it. Marketing copy uses this. */
export const TEMPLATE_COUNT =
  ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][
    TEMPLATES.length
  ] ?? String(TEMPLATES.length);

/** An id we no longer know (a retired template) falls back to the free one. */
export function getTemplate(id: string | undefined): CvTemplate {
  return TEMPLATES.find((template) => template.id === id) ?? TEMPLATES[0];
}

/** Real render of the template, drawn by `pnpm templates:preview`. */
export function templatePreviewPath(id: string): string {
  return `/templates/${id}.png`;
}
