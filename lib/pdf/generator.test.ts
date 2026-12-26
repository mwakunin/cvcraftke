import { describe, expect, it } from "vitest";
import { SAMPLE_CV } from "@/lib/sample-cv";
import { TEMPLATES } from "@/lib/templates";
import { contentOf, draw, overlaps, squash } from "@/lib/test/pdf";

const marks = (count: number) =>
  Array.from({ length: count }, (_, i) => `Mark${i}`);

describe.each(TEMPLATES)("$name", ({ id }) => {
  it("prints everything in the CV", async () => {
    const cv = { ...SAMPLE_CV, templateId: id, accentColor: "#1d4ed8" };
    const { text } = await draw(cv);

    const missing = contentOf(cv).filter((piece) => !text.includes(squash(piece)));
    expect(missing).toEqual([]);
  });

  it("prints Gĩkũyũ and Kĩkamba names correctly, with the name first", async () => {
    const fullName = "Wanjirũ wa Mũthĩnĩ";
    const { text } = await draw({
      ...SAMPLE_CV,
      templateId: id,
      personalInfo: { ...SAMPLE_CV.personalInfo, fullName },
    });
    expect(text.slice(0, squash(fullName).length)).toBe(squash(fullName));
  });

  // Each of these is taller than a page while being short in characters, or is
  // a single piece that no page could hold.
  it.each([
    ["a summary of many short lines", 80, { summary: marks(80).join("\n") }],
    [
      "a job described in many short lines",
      80,
      { experience: [{ ...SAMPLE_CV.experience[0], achievements: [], description: marks(80).join("\n") }] },
    ],
    [
      "one enormous bullet",
      900,
      { experience: [{ ...SAMPLE_CV.experience[0], achievements: [marks(900).join(" ")] }] },
    ],
    [
      "a very long list of skills",
      200,
      { skills: { ...SAMPLE_CV.skills, technical: marks(200) } },
    ],
  ])("continues %s on the next page", async (_, count, part) => {
    const { pages } = await draw({ ...SAMPLE_CV, ...part, templateId: id });

    expect(pages.length).toBeGreaterThan(1);
    const words = pages.flat().map((item) => item.str).join(" ");
    expect(new Set(words.match(/Mark\d+/g)).size).toBe(count);
    for (const page of pages) {
      expect(Math.min(...page.map((item) => item.y))).toBeGreaterThan(30);
      expect(overlaps(page)).toEqual([]);
    }
  });

  it("copes with an empty CV", async () => {
    const { pages } = await draw({ templateId: id });
    expect(pages).toHaveLength(1);
  });
});

describe("generateCVPDF", () => {
  const cv = { ...SAMPLE_CV, templateId: "classic-professional" };

  it("puts the watermark on every page, and only when asked", async () => {
    const long = {
      ...cv,
      experience: Array.from({ length: 5 }, () => SAMPLE_CV.experience).flat(),
    };
    const marked = await draw(long, "CVCraft Free");
    expect(marked.pages.length).toBeGreaterThan(1);
    for (const page of marked.pages) {
      expect(squash(page.map((item) => item.str).join(""))).toContain("cvcraftfree");
    }

    expect((await draw(long)).text).not.toContain("cvcraftfree");
  });

  it("breaks an address too long for the sidebar without changing it", async () => {
    const email = "wanjiru.achieng.operations@averylongcompanyname.co.ke";
    const { text } = await draw({
      ...cv,
      templateId: "executive-bold",
      personalInfo: { ...SAMPLE_CV.personalInfo, email },
    });
    expect(text).toContain(email);
  });

  it("draws a CV saved with a template or colour that no longer exists", async () => {
    const { text } = await draw({ ...cv, templateId: "retired", accentColor: "blue" });
    expect(text).toContain(squash(SAMPLE_CV.summary));
  });
});
