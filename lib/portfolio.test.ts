import { describe, expect, it } from "vitest";
import {
  buildPublicProfile,
  portfolioFont,
  portfolioTheme,
} from "./portfolio";
import { SAMPLE_CV } from "./sample-cv";

describe("buildPublicProfile", () => {
  it("keeps contact details and private fields off the public page", () => {
    // A whole row, as the page has it, not just the form fields.
    const row = { ...SAMPLE_CV, userId: "user-1", atsScore: 41 };
    const json = JSON.stringify(
      buildPublicProfile(row, { showSocialLinks: true })
    );

    const { email, phone, location } = SAMPLE_CV.personalInfo;
    for (const secret of [email, phone, location, "user-1", "atsScore"]) {
      expect(json).not.toContain(secret);
    }
    expect(json).toContain("Wanjirũ Achieng");
    expect(json).toContain("Example Logistics Ltd");
  });

  it("gives the job they chose, or else their latest", () => {
    const headlineOf = (headline?: string) =>
      buildPublicProfile(
        {
          ...SAMPLE_CV,
          personalInfo: { ...SAMPLE_CV.personalInfo, headline },
        },
        { showSocialLinks: true }
      ).headline;

    expect(headlineOf("Head of Supply")).toBe("Head of Supply");
    expect(headlineOf("  ")).toBe(SAMPLE_CV.experience[0].position);
    expect(headlineOf()).toBe(SAMPLE_CV.experience[0].position);
  });

  it("only links to web addresses", () => {
    const { links } = buildPublicProfile(
      {
        personalInfo: {
          ...SAMPLE_CV.personalInfo,
          linkedIn: "javascript:alert(1)",
          github: "github.com/example",
          website: "https://example.com",
        },
      },
      { showSocialLinks: true }
    );
    expect(links).toEqual([{ label: "Website", url: "https://example.com" }]);
  });

  it("leaves the links out when they are switched off", () => {
    expect(
      buildPublicProfile(SAMPLE_CV, { showSocialLinks: false }).links
    ).toEqual([]);
  });

  it("copes with an empty CV", () => {
    expect(buildPublicProfile({}, { showSocialLinks: true })).toEqual({
      name: "",
      headline: "",
      about: "",
      sections: [],
      links: [],
    });
  });
});

it("maps stored values that no longer exist to ones that do", () => {
  expect(portfolioFont("Playfair Display")).toBe("Gelasio");
  expect(portfolioFont("Comic Sans")).toBe("Inter");
  expect(portfolioTheme("retired")).toBe("modern");
});
