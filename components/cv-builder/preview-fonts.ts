// components/cv-builder/preview-fonts.ts
import localFont from "next/font/local";
import type { CvFont } from "@/lib/templates";

/**
 * The PDF's own font files, so the preview wraps lines where the download does.
 *
 * Each family is two files (see lib/pdf/generator.tsx). `preload: false` keeps
 * them off every page: a browser fetches one only when a preview uses it.
 * next/font needs literal arguments, which is why these can't be a loop.
 */
const inter = localFont({
  src: [
    { path: "../../lib/pdf/fonts/inter-latin-400-normal.woff", weight: "400" },
    { path: "../../lib/pdf/fonts/inter-latin-600-normal.woff", weight: "600" },
    { path: "../../lib/pdf/fonts/inter-latin-700-normal.woff", weight: "700" },
  ],
  preload: false,
  adjustFontFallback: false,
});
const interExtended = localFont({
  src: [
    { path: "../../lib/pdf/fonts/inter-latin-ext-400-normal.woff", weight: "400" },
    { path: "../../lib/pdf/fonts/inter-latin-ext-600-normal.woff", weight: "600" },
    { path: "../../lib/pdf/fonts/inter-latin-ext-700-normal.woff", weight: "700" },
  ],
  preload: false,
  adjustFontFallback: false,
});

const poppins = localFont({
  src: [
    { path: "../../lib/pdf/fonts/poppins-latin-400-normal.woff", weight: "400" },
    { path: "../../lib/pdf/fonts/poppins-latin-600-normal.woff", weight: "600" },
    { path: "../../lib/pdf/fonts/poppins-latin-700-normal.woff", weight: "700" },
  ],
  preload: false,
  adjustFontFallback: false,
});
const poppinsExtended = localFont({
  src: [
    { path: "../../lib/pdf/fonts/poppins-latin-ext-400-normal.woff", weight: "400" },
    { path: "../../lib/pdf/fonts/poppins-latin-ext-600-normal.woff", weight: "600" },
    { path: "../../lib/pdf/fonts/poppins-latin-ext-700-normal.woff", weight: "700" },
  ],
  preload: false,
  adjustFontFallback: false,
});

const robotoMono = localFont({
  src: [
    { path: "../../lib/pdf/fonts/roboto-mono-latin-400-normal.woff", weight: "400" },
    { path: "../../lib/pdf/fonts/roboto-mono-latin-600-normal.woff", weight: "600" },
    { path: "../../lib/pdf/fonts/roboto-mono-latin-700-normal.woff", weight: "700" },
  ],
  preload: false,
  adjustFontFallback: false,
});
const robotoMonoExtended = localFont({
  src: [
    { path: "../../lib/pdf/fonts/roboto-mono-latin-ext-400-normal.woff", weight: "400" },
    { path: "../../lib/pdf/fonts/roboto-mono-latin-ext-600-normal.woff", weight: "600" },
    { path: "../../lib/pdf/fonts/roboto-mono-latin-ext-700-normal.woff", weight: "700" },
  ],
  preload: false,
  adjustFontFallback: false,
});

const gelasio = localFont({
  src: [
    { path: "../../lib/pdf/fonts/gelasio-latin-400-normal.woff", weight: "400" },
    { path: "../../lib/pdf/fonts/gelasio-latin-600-normal.woff", weight: "600" },
    { path: "../../lib/pdf/fonts/gelasio-latin-700-normal.woff", weight: "700" },
  ],
  preload: false,
  adjustFontFallback: false,
});
const gelasioExtended = localFont({
  src: [
    { path: "../../lib/pdf/fonts/gelasio-latin-ext-400-normal.woff", weight: "400" },
    { path: "../../lib/pdf/fonts/gelasio-latin-ext-600-normal.woff", weight: "600" },
    { path: "../../lib/pdf/fonts/gelasio-latin-ext-700-normal.woff", weight: "700" },
  ],
  preload: false,
  adjustFontFallback: false,
});

const stack = (
  ...fonts: { style: { fontFamily: string } }[]
) => fonts.map((font) => font.style.fontFamily).join(", ");

export const PREVIEW_FONTS: Record<CvFont, string> = {
  Inter: `${stack(inter, interExtended)}, sans-serif`,
  Poppins: `${stack(poppins, poppinsExtended)}, sans-serif`,
  "Roboto Mono": `${stack(robotoMono, robotoMonoExtended)}, monospace`,
  Gelasio: `${stack(gelasio, gelasioExtended)}, serif`,
};
