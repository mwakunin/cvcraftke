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

/** The accent, darkened only as far as it takes to read as text on white. */
export function accentAsText(accent: string): string {
  let channels = [1, 3, 5].map((start) =>
    parseInt(accent.slice(start, start + 2), 16)
  );
  const hex = () =>
    `#${channels.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`;

  // 5.5:1 leaves room for the lightly tinted panels it is also used on.
  while (1.05 / (luminance(hex()) + 0.05) < 5.5) {
    channels = channels.map((channel) => channel * 0.92);
  }
  return hex();
}
