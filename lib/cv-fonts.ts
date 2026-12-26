import localFont from "next/font/local";
import type { CvFont } from "@/lib/templates";

/**
 * The PDF's own font files, for the CV preview (so it wraps lines where the
 * download does) and for public portfolios.
 *
 * Each family is two files (see lib/pdf/generator.tsx). `preload: false` keeps
 * them off every page: a browser fetches one only when a page uses it.
 * next/font needs literal arguments, which is why these can't be a loop.
 */
const inter = localFont({
  src: [
    { path: "./pdf/fonts/inter-latin-400-normal.woff", weight: "400" },
    { path: "./pdf/fonts/inter-latin-600-normal.woff", weight: "600" },
    { path: "./pdf/fonts/inter-latin-700-normal.woff", weight: "700" },
  ],
  preload: false,
  adjustFontFallback: false,
});
const interExtended = localFont({
  src: [
    { path: "./pdf/fonts/inter-latin-ext-400-normal.woff", weight: "400" },
    { path: "./pdf/fonts/inter-latin-ext-600-normal.woff", weight: "600" },
    { path: "./pdf/fonts/inter-latin-ext-700-normal.woff", weight: "700" },
  ],
  preload: false,
  adjustFontFallback: false,
});

const poppins = localFont({
  src: [
    { path: "./pdf/fonts/poppins-latin-400-normal.woff", weight: "400" },
    { path: "./pdf/fonts/poppins-latin-600-normal.woff", weight: "600" },
    { path: "./pdf/fonts/poppins-latin-700-normal.woff", weight: "700" },
  ],
  preload: false,
  adjustFontFallback: false,
});
const poppinsExtended = localFont({
  src: [
    { path: "./pdf/fonts/poppins-latin-ext-400-normal.woff", weight: "400" },
    { path: "./pdf/fonts/poppins-latin-ext-600-normal.woff", weight: "600" },
    { path: "./pdf/fonts/poppins-latin-ext-700-normal.woff", weight: "700" },
  ],
  preload: false,
  adjustFontFallback: false,
});

const robotoMono = localFont({
  src: [
    { path: "./pdf/fonts/roboto-mono-latin-400-normal.woff", weight: "400" },
    { path: "./pdf/fonts/roboto-mono-latin-600-normal.woff", weight: "600" },
    { path: "./pdf/fonts/roboto-mono-latin-700-normal.woff", weight: "700" },
  ],
  preload: false,
  adjustFontFallback: false,
});
const robotoMonoExtended = localFont({
  src: [
    { path: "./pdf/fonts/roboto-mono-latin-ext-400-normal.woff", weight: "400" },
    { path: "./pdf/fonts/roboto-mono-latin-ext-600-normal.woff", weight: "600" },
    { path: "./pdf/fonts/roboto-mono-latin-ext-700-normal.woff", weight: "700" },
  ],
  preload: false,
  adjustFontFallback: false,
});

const gelasio = localFont({
  src: [
    { path: "./pdf/fonts/gelasio-latin-400-normal.woff", weight: "400" },
    { path: "./pdf/fonts/gelasio-latin-600-normal.woff", weight: "600" },
    { path: "./pdf/fonts/gelasio-latin-700-normal.woff", weight: "700" },
  ],
  preload: false,
  adjustFontFallback: false,
});
const gelasioExtended = localFont({
  src: [
    { path: "./pdf/fonts/gelasio-latin-ext-400-normal.woff", weight: "400" },
    { path: "./pdf/fonts/gelasio-latin-ext-600-normal.woff", weight: "600" },
    { path: "./pdf/fonts/gelasio-latin-ext-700-normal.woff", weight: "700" },
  ],
  preload: false,
  adjustFontFallback: false,
});

const stack = (
  ...fonts: { style: { fontFamily: string } }[]
) => fonts.map((font) => font.style.fontFamily).join(", ");

export const CV_FONTS: Record<CvFont, string> = {
  Inter: `${stack(inter, interExtended)}, sans-serif`,
  Poppins: `${stack(poppins, poppinsExtended)}, sans-serif`,
  "Roboto Mono": `${stack(robotoMono, robotoMonoExtended)}, monospace`,
  Gelasio: `${stack(gelasio, gelasioExtended)}, serif`,
};
