import { describe, expect, it } from "vitest";
import { missingParts, PART_COUNT } from "./cv-progress";
import { SAMPLE_CV } from "./sample-cv";

const missing = (changes: object = {}) =>
  missingParts({ ...SAMPLE_CV, ...changes }).map((part) => part.step);

describe("what a CV still needs", () => {
  it("is nothing once every part is filled in", () => {
    expect(missing()).toEqual([]);
  });

  it("is everything for an empty one, in the wizard's order", () => {
    const steps = missingParts({}).map((part) => part.step);
    expect(steps).toEqual([
      "personal",
      "summary",
      "experience",
      "education",
      "skills",
    ]);
    expect(steps).toHaveLength(PART_COUNT);
  });

  it("copes with the empty columns of a stored CV", () => {
    expect(
      missing({ summary: null, experience: null, education: null, skills: null })
    ).toEqual(["summary", "experience", "education", "skills"]);
    expect(missing({ summary: "  " })).toEqual(["summary"]);
  });

  it("counts any three skills, not only technical ones", () => {
    const skills = (technical: string[], soft: string[]) => ({
      skills: { technical, soft, languages: [] },
    });
    expect(missing(skills(["Excel"], ["Listening", "Patience"]))).toEqual([]);
    expect(missing(skills(["Excel"], ["Listening"]))).toEqual(["skills"]);
  });

  it("names the box that is wrong, not the ones that are fine", () => {
    const advice = (changes: object) =>
      missingParts({
        ...SAMPLE_CV,
        personalInfo: { ...SAMPLE_CV.personalInfo, ...changes },
      }).map((part) => part.advice);

    expect(advice({ website: "example.com" })).toEqual([
      "Website/Portfolio: Enter a full address, starting with https://",
    ]);
    expect(advice({ phone: "0712" })).toEqual(["Phone: Invalid phone number"]);
    expect(advice({ phone: "", website: "example.com" })).toEqual([
      expect.stringContaining("Add your name, email, phone number"),
    ]);
  });

  it("doesn't ask for a line under the name, which has a fallback", () => {
    const personalInfo = { ...SAMPLE_CV.personalInfo, headline: "" };
    expect(missing({ personalInfo })).toEqual([]);
  });
});
