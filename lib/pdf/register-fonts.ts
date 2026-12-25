import path from "node:path";
import { Font } from "@react-pdf/renderer";
import type { CvFont } from "@/lib/templates";

/**
 * Bundled rather than fetched, so a download doesn't depend on a font server.
 *
 * Each family comes in two files. The `latin-ext` one matters here: it has the
 * ĩ and ũ of Gĩkũyũ and Kĩkamba names, which the font this used to fetch did
 * not, so "Wanjirũ" was printed as "Wanjiri". react-pdf looks through the
 * families in order for each character.
 *
 * next.config.ts lists this folder in `outputFileTracingIncludes`; without that
 * the files are missing from a serverless deployment.
 */
const FONT_FILES: Record<CvFont, string> = {
  Inter: "inter",
  Poppins: "poppins",
  "Roboto Mono": "roboto-mono",
  Gelasio: "gelasio",
};

const extended = (font: CvFont) => `${font} Extended`;

/** The `fontFamily` to use, so that every character is found. */
export const fontStack = (font: CvFont) => [font, extended(font)];

for (const [family, file] of Object.entries(FONT_FILES) as [CvFont, string][]) {
  for (const [name, subset] of [
    [family, "latin"],
    [extended(family), "latin-ext"],
  ]) {
    Font.register({
      family: name,
      fonts: [400, 600, 700].map((fontWeight) => ({
        fontWeight,
        src: path.join(
          process.cwd(),
          "lib/pdf/fonts",
          `${file}-${subset}-${fontWeight}-normal.woff`
        ),
      })),
    });
  }
}

/**
 * Never hyphenate: "manage-ment" across two lines is a different word to a
 * parser matching keywords. Only text too long for a narrow column, such as a
 * URL, may break, and then without adding a hyphen that isn't in the address.
 */
const LONGEST_UNBROKEN = 22;

Font.registerHyphenationCallback((word) => {
  if (word.length <= LONGEST_UNBROKEN) return [word];
  return (word.match(/.{1,8}/gu) ?? [word]).map((string) => ({
    string,
    hyphen: null,
  }));
});
