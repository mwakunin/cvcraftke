import { describe, expect, it } from "vitest";
import { accentAsFill, accentAsText, DEFAULT_ACCENT, textOn } from "./colour";

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
};

// Anyone can pick any colour, so try a spread of them.
const steps = ["00", "33", "66", "99", "cc", "ff"];
const colours = [
  DEFAULT_ACCENT,
  ...steps.flatMap((r) =>
    steps.flatMap((g) => steps.map((b) => `#${r}${g}${b}`))
  ),
];

describe("website colours", () => {
  it("can be read whatever colour the owner picks", () => {
    const tooFaint = colours.filter((colour) => {
      const fill = accentAsFill(colour);
      return (
        contrast(fill, textOn(fill)) < 4.5 ||
        contrast(accentAsText(colour), "#ffffff") < 4.5
      );
    });
    expect(tooFaint).toEqual([]);
  });

  it("are left alone when they can be read already", () => {
    for (const colour of ["#0f766e", "#7c3aed", "#f59e0b", "#1f2937"]) {
      expect(accentAsFill(colour)).toBe(colour);
    }
  });
});
