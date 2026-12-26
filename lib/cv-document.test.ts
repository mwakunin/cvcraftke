import { describe, expect, it } from "vitest";
import { buildCvDocument } from "./cv-document";
import { SAMPLE_CV } from "./sample-cv";

const [job] = SAMPLE_CV.experience;
const headline = (...jobs: Partial<typeof job>[]) =>
  buildCvDocument({ experience: jobs.map((each) => ({ ...job, ...each })) }).headline;

const intern = { position: "Intern", startDate: "2019-01", endDate: "2019-06", current: false };
const clerk = { position: "Clerk", startDate: "2019-07", endDate: "2022-03", current: false };
const manager = { position: "Manager", startDate: "2022-04", endDate: "", current: true };

describe("the headline", () => {
  it("is the current job, in whatever order they were added", () => {
    expect(headline(intern, clerk, manager)).toBe("Manager");
    expect(headline(manager, clerk, intern)).toBe("Manager");
  });

  it("is the last one held when none is current", () => {
    expect(headline(intern, clerk)).toBe("Clerk");
  });

  it("is the first when the dates don't say", () => {
    const undated = { startDate: "", endDate: "", current: false };
    expect(headline({ ...intern, ...undated }, { ...clerk, ...undated })).toBe("Intern");
    expect(headline()).toBe("");
  });
});
