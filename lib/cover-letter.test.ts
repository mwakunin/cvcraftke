import { describe, expect, it } from "vitest";
import { composeLetter } from "./cover-letter";

const parts = {
  name: "Wanjirũ Kamau",
  contacts: ["wanjiru@example.com", "0712 345 678"],
  recipient: "Ms Achieng",
  companyName: "Acme Ltd",
  jobTitle: "Accountant",
  body: "\nFirst.\n\nSecond.\n",
  date: new Date("2026-12-24T22:00:00Z"),
};

describe("composeLetter", () => {
  it("sets the letter out, dated in Kenya", () => {
    expect(composeLetter(parts)).toBe(
      [
        "Wanjirũ Kamau\nwanjiru@example.com\n0712 345 678",
        "25 December 2026",
        "Ms Achieng\nAcme Ltd",
        "Dear Ms Achieng,",
        "RE: Application for the position of Accountant",
        "First.",
        "Second.",
        "Yours sincerely,",
        "Wanjirũ Kamau",
      ].join("\n\n")
    );
  });

  it("works without a reader's name or contact details", () => {
    const letter = composeLetter({ ...parts, recipient: null, contacts: [] });
    expect(letter).toMatch(/^25 December 2026\n\nAcme Ltd\n\nDear Hiring Manager,/);
    expect(letter).toMatch(/Yours faithfully,\n\nWanjirũ Kamau$/);
  });
});
