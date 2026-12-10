/**
 * Color utilities shared by notification components (`Alert`, `Toast`, …).
 *
 * Used by any component that accepts a `color` prop and needs to auto-derive
 * readable text/icon colors, darkened border/accent shades, or luminance checks.
 *
 * Theme colors are `rgba(r, g, b, a)` strings. Arbitrary CSS colors passed by
 * consumers are read directly when they are rgb()/rgba() or 3/4/6/8-digit hex;
 * in a browser, other colours (names, hsl() …) are normalised through a canvas
 * first. What still can't be read (CSS variables, currentColor, anything in
 * jsdom/SSR beyond rgb and hex) falls back gracefully: the original string, or
 * dark text for getReadableColor.
 */

/** Parses rgb()/rgba() and #rgb, #rgba, #rrggbb, #rrggbbaa (alpha ignored). */
const parseRgbSyntax = (color: string): [number, number, number] | null => {
  const rgbMatch = color.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (rgbMatch) {
    return [
      parseInt(rgbMatch[1], 10),
      parseInt(rgbMatch[2], 10),
      parseInt(rgbMatch[3], 10),
    ];
  }

  // The '#' stays optional for 6 digits only, as before: a bare 3- or
  // 4-letter word is more likely a colour name than hex.
  const hex =
    /^#?([a-f\d]{6})$/i.exec(color)?.[1] ??
    /^#([a-f\d]{8})$/i.exec(color)?.[1].slice(0, 6) ??
    /^#([a-f\d]{3,4})$/i
      .exec(color)?.[1]
      .slice(0, 3)
      .replace(/./g, (digit) => digit + digit);
  if (hex) {
    return [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
    ];
  }

  return null;
};

let colorContext: CanvasRenderingContext2D | null | undefined;
const normalizedColors = new Map<string, string | null>();

/**
 * Lets the browser turn any other CSS colour (names, hsl(), hwb(), color())
 * into #rrggbb or rgba() through a canvas fillStyle. Returns null outside a
 * browser, in jsdom (its canvas is a stub that logs an error), and for colours
 * the browser rejects. CSS variables and currentColor can't be resolved here:
 * they need an element to resolve against.
 */
const normalizeWithCanvas = (color: string): string | null => {
  if (normalizedColors.has(color)) return normalizedColors.get(color)!;

  if (colorContext === undefined) {
    colorContext =
      typeof document === 'undefined' ||
      typeof navigator === 'undefined' ||
      navigator.userAgent.includes('jsdom')
        ? null
        : document.createElement('canvas').getContext('2d');
  }
  let result: string | null = null;
  if (colorContext) {
    // An invalid colour leaves fillStyle unchanged, so set two different
    // sentinels and accept the result only if both runs agree.
    colorContext.fillStyle = '#000000';
    colorContext.fillStyle = color;
    const first = String(colorContext.fillStyle);
    colorContext.fillStyle = '#ffffff';
    colorContext.fillStyle = color;
    result = first === String(colorContext.fillStyle) ? first : null;
  }
  normalizedColors.set(color, result);
  return result;
};

/** Extracts [r, g, b] (0-255) from a CSS colour; null if it can't be read. */
function parseRgb(color: string): [number, number, number] | null {
  const direct = parseRgbSyntax(color.trim());
  if (direct) return direct;

  const normalized = normalizeWithCanvas(color.trim());
  return normalized ? parseRgbSyntax(normalized) : null;
}

/**
 * Computes relative luminance (WCAG 2.x formula).
 * Returns a value in [0, 1] — 0 = black, 1 = white.
 */
function getRelativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Returns `true` when the color is perceptually dark enough to need light
 * text/icons on top of it.
 *
 * Uses the WCAG luminance threshold (L < 0.179 ≈ midpoint between black and
 * "mid-grey" at contrast ratio ~3:1 against white).
 */
export function isColorDark(color: string): boolean {
  const rgb = parseRgb(color);
  if (!rgb) return false;
  return getRelativeLuminance(rgb) < 0.179;
}

// ─── HSL conversion helpers ───────────────────────────────────────────────────

/** Converts linearized sRGB [0-255] to [h, s, l] each in [0, 1]. */
function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
    else if (max === gn) h = ((bn - rn) / d + 2) / 6;
    else h = ((rn - gn) / d + 4) / 6;
  }

  return [h, s, l];
}

function hue2rgb(p: number, q: number, t: number): number {
  const tt = ((t % 1) + 1) % 1; // normalize to [0, 1]
  if (tt < 1 / 6) return p + (q - p) * 6 * tt;
  if (tt < 1 / 2) return q;
  if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
  return p;
}

/** Converts [h, s, l] (each in [0, 1]) to [r, g, b] (each in [0-255]). */
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, h) * 255),
    Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  ];
}

/**
 * Returns a darkened version of the color by **reducing HSL lightness** by
 * `amount` (default 0.35 → 35 percentage points darker).
 *
 * Converting through HSL preserves the hue and saturation so light pastel
 * colors (e.g. `greenLighter`) darken to a recognizable mid-shade of the same
 * hue rather than washing out to grey (which a naïve per-channel multiply does).
 *
 * Falls back to the original string when the color format is not parsable
 * (e.g. CSS named colors, `hsl()`, `color-mix()`).
 */
export function darkenColor(color: string, amount = 0.35): string {
  const rgb = parseRgb(color);
  if (!rgb) return color;

  const [h, s, l] = rgbToHsl(...rgb);
  const [r, g, b] = hslToRgb(h, s, Math.max(0, l - amount));
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Returns either `'rgba(255, 255, 255, 1)'` (white) or `'rgba(43, 45, 49, 1)'`
 * (greyDarker) depending on whether the background color is perceived as dark
 * or light.
 *
 * Intended for computing readable text/icon colors on a custom background.
 *
 * @param bgColor - The background color to contrast against.
 * @param darkText - The dark text color to use on light backgrounds.
 *                   Defaults to `rgba(43, 45, 49, 1)` (theme `greyDarker`).
 * @param lightText - The light text color to use on dark backgrounds.
 *                    Defaults to `rgba(255, 255, 255, 1)` (white).
 */
export function getContrastColor(
  bgColor: string,
  darkText = 'rgba(43, 45, 49, 1)',
  lightText = 'rgba(255, 255, 255, 1)',
): string {
  return isColorDark(bgColor) ? lightText : darkText;
}

/** WCAG 2.x contrast ratio between two relative luminances. */
const getContrastRatio = (a: number, b: number): number => {
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
};

/**
 * Returns whichever of `darkText` / `lightText` has the higher WCAG contrast
 * ratio against `bgColor`.
 *
 * Unlike {@link getContrastColor}, which uses a fixed luminance threshold
 * tuned for pure black, this measures both candidates — so mid-tone
 * backgrounds such as the theme `blue` get white text, matching the design.
 *
 * Falls back to `darkText` when any of the colors cannot be parsed.
 *
 * @param bgColor - The background color to contrast against.
 * @param darkText - Candidate for light backgrounds. Defaults to `greyDarker`.
 * @param lightText - Candidate for dark backgrounds. Defaults to white.
 */
export const getReadableColor = (
  bgColor: string,
  darkText = 'rgba(43, 45, 49, 1)',
  lightText = 'rgba(255, 255, 255, 1)',
): string => {
  const bg = parseRgb(bgColor);
  const dark = parseRgb(darkText);
  const light = parseRgb(lightText);
  if (!bg || !dark || !light) return darkText;

  const bgL = getRelativeLuminance(bg);
  return getContrastRatio(bgL, getRelativeLuminance(light)) >
    getContrastRatio(bgL, getRelativeLuminance(dark))
    ? lightText
    : darkText;
};

/**
 * Darkens `color` in small lightness steps until it reaches `minRatio` WCAG
 * contrast against `bgColor`, keeping its hue — e.g. turquoise text on a
 * near-white tint becomes a deep teal instead of an unreadable light one.
 * Colours that already pass come back unchanged; colours that can't be read
 * come back as they are.
 *
 * @param color - The text/icon colour to make readable.
 * @param bgColor - The background it sits on. Defaults to white.
 * @param minRatio - Contrast to reach. Defaults to 4.5 (WCAG AA body text).
 */
export const ensureContrast = (
  color: string,
  bgColor = 'rgb(255, 255, 255)',
  minRatio = 4.5,
): string => {
  const bg = parseRgb(bgColor);
  if (!bg || !parseRgb(color)) return color;
  const bgL = getRelativeLuminance(bg);

  let current = color;
  // 20 steps of 5 points take any lightness to black.
  for (let step = 0; step < 20; step++) {
    const rgb = parseRgb(current)!;
    if (getContrastRatio(getRelativeLuminance(rgb), bgL) >= minRatio) break;
    current = darkenColor(current, 0.05);
  }
  return current;
};

/**
 * Mixes a colour with white, keeping `weight` (0-1) of the colour, as a solid
 * `rgb()` string. Gives a pale tint of any colour, such as a light circle
 * behind an icon.
 *
 * Colours that can't be read here (CSS variables, currentColor, anything in
 * jsdom/SSR beyond rgb and hex) are left to the browser through
 * `color-mix()`.
 *
 * @param color - Any CSS colour.
 * @param weight - Share of `color` in the mix, from 0 (white) to 1 (the colour).
 */
export const tintColor = (color: string, weight: number): string => {
  const rgb = parseRgb(color);
  if (!rgb) {
    return `color-mix(in srgb, ${color} ${Math.round(weight * 100)}%, white)`;
  }
  const [r, g, b] = rgb.map((channel) =>
    Math.round(channel * weight + 255 * (1 - weight)),
  );
  return `rgb(${r}, ${g}, ${b})`;
};
