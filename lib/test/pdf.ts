import { extractTextItems } from "unpdf";
import { buildCvDocument, type CvSource } from "@/lib/cv-document";
import { generateCVPDF } from "@/lib/pdf/generator";
import { SAMPLE_CV } from "@/lib/sample-cv";

/** Line breaks and column gaps are layout, so compare without white space. */
export const squash = (text: string) => text.replace(/\s+/g, "").toLowerCase();

export async function read(pdf: Uint8Array) {
  const { items } = await extractTextItems(new Uint8Array(pdf));
  const pages = items.map((page) => page.filter((item) => item.str.trim()));
  return {
    pages,
    text: squash(pages.flatMap((page) => page.map((i) => i.str)).join("")),
  };
}

export const draw = async (cv: CvSource, watermark?: string) =>
  read(await generateCVPDF(cv, { watermark }));

/** Everything the CV says, one string per piece. */
export function contentOf(cv: CvSource): string[] {
  const doc = buildCvDocument(cv);
  return [
    doc.name,
    doc.headline,
    ...doc.contacts,
    ...doc.links,
    ...Object.values(doc.sections).flatMap((section) => [
      section.title,
      section.text ?? "",
      ...(section.entries ?? []).flatMap((entry) => [
        entry.heading,
        entry.detail,
        entry.dates,
        entry.text,
        ...entry.bullets,
      ]),
      ...(section.groups ?? []).flatMap((group) => group.items),
    ]),
  ].filter(Boolean);
}

type Item = Awaited<ReturnType<typeof draw>>["pages"][number][number];

/** Pairs of strings printed on top of each other. */
function overlaps(page: Item[]): string[] {
  const found: string[] = [];
  page.forEach((a, index) => {
    for (const b of page.slice(index + 1)) {
      const sideBySide = a.x + a.width <= b.x + 1 || b.x + b.width <= a.x + 1;
      const sameLine = Math.abs(a.y - b.y) < 0.5;
      const apart = Math.abs(a.y - b.y) >= Math.min(a.fontSize, b.fontSize) * 0.8;
      if (!sideBySide && !sameLine && !apart) found.push(`${a.str} / ${b.str}`);
    }
  });
  return found;
}

/**
 * Draw a CV at many lengths and report anything that goes wrong where its pages
 * break. Those faults show up only at certain lengths, so this moves the foot
 * of the page through the CV two lines at a time.
 */
export async function pageBreakProblems(templateId: string): Promise<string[]> {
  const [job] = SAMPLE_CV.experience;
  const problems: string[] = [];

  for (let lines = 0; lines < 24; lines += 2) {
    const cv: CvSource = {
      ...SAMPLE_CV,
      templateId,
      experience: [
        {
          ...job,
          achievements: Array.from({ length: lines }, (_, i) => `Extra line ${i}`),
        },
        ...SAMPLE_CV.experience,
        ...SAMPLE_CV.experience,
      ],
      certifications: Array.from({ length: 8 }, (_, i) => ({
        ...SAMPLE_CV.certifications[0],
        name: `Certificate number ${i}`,
      })),
    };
    const report = (problem: string) =>
      problems.push(`${lines} extra lines: ${problem}`);

    const { pages, text } = await draw(cv);
    const titles = Object.values(buildCvDocument(cv).sections).map((section) =>
      squash(section.title)
    );

    for (const piece of contentOf(cv)) {
      if (!text.includes(squash(piece))) report(`"${piece}" is missing`);
    }

    for (const page of pages) {
      for (const pair of overlaps(page)) report(`${pair} overlap`);

      const lowest = Math.min(...page.map((item) => item.y));
      if (lowest < 30) report("text runs into the bottom margin");

      for (const item of page) {
        if (!titles.includes(squash(item.str))) continue;
        const followed = page.some(
          (other) =>
            other.y < item.y - 1 &&
            other.x + other.width > item.x &&
            other.x < item.x + 160
        );
        if (!followed) report(`"${item.str}" is alone at the foot of a page`);
      }
    }
  }

  return problems;
}
