import { describe, expect, it } from "vitest";
import { SAMPLE_CV } from "@/lib/sample-cv";
import { TEMPLATES } from "@/lib/templates";
import { contentOf, draw, squash } from "@/lib/test/pdf";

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
