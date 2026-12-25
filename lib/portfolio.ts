import {
  buildCvDocument,
  type CvSection,
  type CvSource,
} from "@/lib/cv-document";
import type { CvFont, SectionId } from "@/lib/templates";

/** Portfolio designs. How each one looks is in components/portfolio/PortfolioSite.tsx. */
export const PORTFOLIO_THEMES = [
  {
    id: "minimal",
    name: "Minimal",
    description: "One quiet column with plenty of space",
  },
  {
    id: "modern",
    name: "Modern",
    description: "Your name and links stay in view beside your work",
  },
  {
    id: "creative",
    name: "Creative",
    description: "Opens with your name, very large, on your colour",
  },
  {
    id: "professional",
    name: "Professional",
    description: "Formal, with headings down the left side",
  },
] as const;

export type PortfolioTheme = (typeof PORTFOLIO_THEMES)[number]["id"];

export const PORTFOLIO_FONTS: readonly { id: CvFont; label: string }[] = [
  { id: "Inter", label: "Inter (clean)" },
  { id: "Poppins", label: "Poppins (rounded)" },
  { id: "Gelasio", label: "Gelasio (serif)" },
  { id: "Roboto Mono", label: "Roboto Mono (technical)" },
];

/** What the owner chose. */
export interface PortfolioSettings {
  theme: string;
  primaryColor: string;
  fontFamily: string;
  showContactForm: boolean;
  showSocialLinks: boolean;
  showResume: boolean;
}

export function portfolioTheme(stored: string): PortfolioTheme {
  return PORTFOLIO_THEMES.find((theme) => theme.id === stored)?.id ?? "modern";
}

/**
 * Georgia and Playfair Display used to be offered but were never loaded, so
 * visitors saw whatever their own machine had. Gelasio is the serif we do ship.
 */
export function portfolioFont(stored: string): CvFont {
  if (stored === "Georgia" || stored === "Playfair Display") return "Gelasio";
  return PORTFOLIO_FONTS.find((font) => font.id === stored)?.id ?? "Inter";
}

const SECTION_ORDER: SectionId[] = [
  "experience",
  "projects",
  "education",
  "skills",
  "certifications",
  "languages",
];

/** Everything a visitor's browser is given about the CV, and nothing else. */
export interface PublicProfile {
  name: string;
  headline: string;
  about: string;
  sections: CvSection[];
  links: { label: string; url: string }[];
}

/**
 * The public half of a CV.
 *
 * A CV row also holds the owner's email, phone number, home area, and ATS score.
 * Anything passed to a client component ends up in the page source, so the page
 * gets this instead of the row. Visitors reach the owner by the contact form.
 */
export function buildPublicProfile(
  cv: CvSource,
  { showSocialLinks }: Pick<PortfolioSettings, "showSocialLinks">
): PublicProfile {
  const { name, headline, sections } = buildCvDocument(cv);
  const info = cv.personalInfo;

  const links = [
    { label: "LinkedIn", url: info?.linkedIn },
    { label: "GitHub", url: info?.github },
    { label: "Website", url: info?.website },
  ].filter((link): link is { label: string; url: string } => isWebUrl(link.url));

  return {
    name,
    headline,
    about: sections.summary?.text ?? "",
    sections: SECTION_ORDER.flatMap((id) => sections[id] ?? []),
    links: showSocialLinks ? links : [],
  };
}

/** CVs saved before links were validated can hold anything, `javascript:` included. */
function isWebUrl(url: string | undefined): boolean {
  try {
    return ["http:", "https:"].includes(new URL(url ?? "").protocol);
  } catch {
    return false;
  }
}
