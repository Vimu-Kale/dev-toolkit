export interface RGBA {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const round = (n: number) => Math.round(n);

/** Expand a 1-char hex digit ("a" → "aa") into a full byte string. */
function expandHexDigit(d: string): string {
  return d + d;
}

/**
 * Parse a CSS color string into RGBA. Accepts #rgb, #rgba, #rrggbb,
 * #rrggbbaa, rgb()/rgba() and hsl()/hsla(). Throws on anything else.
 */
export function parseColor(input: string): RGBA {
  const str = input.trim();

  // Hex forms.
  const hex = str.replace(/^#/, "");
  if (/^#?[0-9a-fA-F]+$/.test(str) && (hex.length === 3 || hex.length === 4 || hex.length === 6 || hex.length === 8)) {
    let r: number, g: number, b: number, a = 1;
    if (hex.length === 3 || hex.length === 4) {
      r = parseInt(expandHexDigit(hex[0]), 16);
      g = parseInt(expandHexDigit(hex[1]), 16);
      b = parseInt(expandHexDigit(hex[2]), 16);
      if (hex.length === 4) a = parseInt(expandHexDigit(hex[3]), 16) / 255;
    } else {
      r = parseInt(hex.slice(0, 2), 16);
      g = parseInt(hex.slice(2, 4), 16);
      b = parseInt(hex.slice(4, 6), 16);
      if (hex.length === 8) a = parseInt(hex.slice(6, 8), 16) / 255;
    }
    return { r, g, b, a };
  }

  // rgb() / rgba().
  const rgbMatch = str.match(/^rgba?\(\s*([^)]+)\)$/i);
  if (rgbMatch) {
    const parts = rgbMatch[1].split(/[,/\s]+/).filter(Boolean);
    if (parts.length === 3 || parts.length === 4) {
      const r = clamp(round(parseFloat(parts[0])), 0, 255);
      const g = clamp(round(parseFloat(parts[1])), 0, 255);
      const b = clamp(round(parseFloat(parts[2])), 0, 255);
      const a = parts.length === 4 ? clamp(parseAlpha(parts[3]), 0, 1) : 1;
      if ([r, g, b].every((n) => Number.isFinite(n))) return { r, g, b, a };
    }
  }

  // hsl() / hsla().
  const hslMatch = str.match(/^hsla?\(\s*([^)]+)\)$/i);
  if (hslMatch) {
    const parts = hslMatch[1].split(/[,/\s]+/).filter(Boolean);
    if (parts.length === 3 || parts.length === 4) {
      const h = parseFloat(parts[0]);
      const s = parseFloat(parts[1]);
      const l = parseFloat(parts[2]);
      const a = parts.length === 4 ? clamp(parseAlpha(parts[3]), 0, 1) : 1;
      if ([h, s, l].every((n) => Number.isFinite(n))) {
        const rgb = hslToRgb({ h, s, l });
        return { ...rgb, a };
      }
    }
  }

  throw new Error("Unrecognized color.");
}

/** Parse an alpha token: a bare 0–1 number, or a percentage ("50%"). */
function parseAlpha(token: string): number {
  if (token.endsWith("%")) return parseFloat(token) / 100;
  return parseFloat(token);
}

const hex2 = (n: number) => clamp(round(n), 0, 255).toString(16).padStart(2, "0");

/** Format RGBA as a hex string (lowercase). Alpha byte included only if a<1. */
export function toHex({ r, g, b, a }: RGBA): string {
  const base = `#${hex2(r)}${hex2(g)}${hex2(b)}`;
  return a < 1 ? `${base}${hex2(clamp(a, 0, 1) * 255)}` : base;
}

/** Format as rgb()/rgba(); alpha shown only when a<1. */
export function toRgbString({ r, g, b, a }: RGBA): string {
  const R = clamp(round(r), 0, 255);
  const G = clamp(round(g), 0, 255);
  const B = clamp(round(b), 0, 255);
  return a < 1
    ? `rgba(${R}, ${G}, ${B}, ${+a.toFixed(3)})`
    : `rgb(${R}, ${G}, ${B})`;
}

/** Format as hsl()/hsla(); alpha shown only when a<1. */
export function toHslString({ r, g, b, a }: RGBA): string {
  const { h, s, l } = rgbToHsl({ r, g, b });
  const H = round(h);
  const S = round(s);
  const L = round(l);
  return a < 1
    ? `hsla(${H}, ${S}%, ${L}%, ${+a.toFixed(3)})`
    : `hsl(${H}, ${S}%, ${L}%)`;
}

/** Convert RGB (0–255) to HSL (h 0–360, s/l 0–100). */
export function rgbToHsl({ r, g, b }: RGB): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case rn:
        h = ((gn - bn) / d) % 6;
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
    }
    h *= 60;
    if (h < 0) h += 360;
  }

  return { h, s: s * 100, l: l * 100 };
}

/** Convert HSL (h 0–360, s/l 0–100) to RGB (0–255). */
export function hslToRgb({ h, s, l }: HSL): RGB {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;

  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;
  if (hn < 60) [r, g, b] = [c, x, 0];
  else if (hn < 120) [r, g, b] = [x, c, 0];
  else if (hn < 180) [r, g, b] = [0, c, x];
  else if (hn < 240) [r, g, b] = [0, x, c];
  else if (hn < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return {
    r: round((r + m) * 255),
    g: round((g + m) * 255),
    b: round((b + m) * 255),
  };
}

/** WCAG relative luminance of an sRGB color. */
export function relativeLuminance({ r, g, b }: RGB): number {
  const channel = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG contrast ratio between two colors (1–21). */
export function contrastRatio(c1: RGB, c2: RGB): number {
  const l1 = relativeLuminance(c1);
  const l2 = relativeLuminance(c2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export interface WcagRating {
  aaNormal: boolean;
  aaaNormal: boolean;
  aaLarge: boolean;
  aaaLarge: boolean;
}

/** WCAG pass/fail thresholds for a given contrast ratio. */
export function wcagRating(ratio: number): WcagRating {
  return {
    aaNormal: ratio >= 4.5,
    aaaNormal: ratio >= 7,
    aaLarge: ratio >= 3,
    aaaLarge: ratio >= 4.5,
  };
}
