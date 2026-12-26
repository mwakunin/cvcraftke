/** Relative luminance per WCAG, 0 (black) to 1 (white). */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Text colour to put on a block of `background`. Users pick any accent they
 * like, so a pale yellow sidebar has to get dark text. Above 0.3, white falls
 * under 3:1, the least that large text needs.
 */
export function textOn(background: string): "#ffffff" | "#111827" {
  return luminance(background) > 0.3 ? "#111827" : "#ffffff";
}

export const DEFAULT_ACCENT = "#3b82f6";

/** Rows written before accent colours were validated could hold anything. */
export function safeAccent(colour: string | null | undefined): string {
  return colour && /^#[0-9a-f]{6}$/i.test(colour) ? colour : DEFAULT_ACCENT;
}

/** The colour, darkened only as far as it takes to reach this contrast with white. */
function darken(colour: string, contrast: number): string {
  let channels = [1, 3, 5].map((start) =>
    parseInt(colour.slice(start, start + 2), 16)
  );
  const hex = () =>
    `#${channels.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`;

  while (1.05 / (luminance(hex()) + 0.05) < contrast) {
    channels = channels.map((channel) => channel * 0.98);
  }
  return hex();
}

/**
 * The accent to read as text on white. 5.5:1 leaves room for the lightly tinted
 * panels it is also used on.
 */
export const accentAsText = (accent: string) => darken(accent, 5.5);

/**
 * The accent to put words on, for a website. `textOn` keeps white down to 3:1, so
 * that a CV has exactly the colour its owner chose. Here it can be a shade darker.
 */
export const accentAsFill = (accent: string) =>
  textOn(accent) === "#ffffff" ? darken(accent, 4.5) : accent;
