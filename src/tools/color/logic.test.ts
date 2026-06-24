import { describe, it, expect } from "vitest";
import {
  parseColor,
  toHex,
  toRgbString,
  toHslString,
  rgbToHsl,
  hslToRgb,
  contrastRatio,
  wcagRating,
} from "./logic";

describe("parseColor", () => {
  it("parses a 6-digit hex", () => {
    expect(parseColor("#7133AE")).toEqual({ r: 113, g: 51, b: 174, a: 1 });
  });

  it("expands a 3-digit shorthand hex", () => {
    expect(parseColor("#abc")).toEqual({ r: 0xaa, g: 0xbb, b: 0xcc, a: 1 });
  });

  it("parses #rgba shorthand with alpha", () => {
    const { r, g, b, a } = parseColor("#abcf");
    expect({ r, g, b }).toEqual({ r: 0xaa, g: 0xbb, b: 0xcc });
    expect(a).toBeCloseTo(1, 5);
  });

  it("parses 8-digit hex with alpha", () => {
    const { a } = parseColor("#11223380");
    expect(a).toBeCloseTo(128 / 255, 5);
  });

  it("parses rgb() and rgba()", () => {
    expect(parseColor("rgb(113, 51, 174)")).toEqual({ r: 113, g: 51, b: 174, a: 1 });
    expect(parseColor("rgba(0, 0, 0, 0.5)")).toEqual({ r: 0, g: 0, b: 0, a: 0.5 });
  });

  it("parses hsl()", () => {
    const { r, g, b } = parseColor("hsl(0, 100%, 50%)");
    expect({ r, g, b }).toEqual({ r: 255, g: 0, b: 0 });
  });

  it("throws on garbage input", () => {
    expect(() => parseColor("not a color")).toThrow("Unrecognized color.");
    expect(() => parseColor("#12")).toThrow("Unrecognized color.");
  });
});

describe("toHex", () => {
  it("formats #7133AE as lowercase #7133ae", () => {
    expect(toHex({ r: 113, g: 51, b: 174, a: 1 })).toBe("#7133ae");
  });

  it("omits alpha when fully opaque", () => {
    expect(toHex({ r: 255, g: 0, b: 0, a: 1 })).toBe("#ff0000");
  });

  it("includes alpha when translucent", () => {
    expect(toHex({ r: 0, g: 0, b: 0, a: 0.5 })).toBe("#00000080");
  });
});

describe("rgb <-> hsl round-trip", () => {
  const samples = [
    { r: 113, g: 51, b: 174 },
    { r: 255, g: 0, b: 0 },
    { r: 18, g: 200, b: 99 },
    { r: 0, g: 0, b: 0 },
    { r: 255, g: 255, b: 255 },
    { r: 128, g: 128, b: 128 },
  ];

  it("returns to the original RGB within ±1 per channel", () => {
    for (const rgb of samples) {
      const back = hslToRgb(rgbToHsl(rgb));
      expect(Math.abs(back.r - rgb.r)).toBeLessThanOrEqual(1);
      expect(Math.abs(back.g - rgb.g)).toBeLessThanOrEqual(1);
      expect(Math.abs(back.b - rgb.b)).toBeLessThanOrEqual(1);
    }
  });
});

describe("string formatters", () => {
  it("emits rgb / hsl strings", () => {
    const c = { r: 255, g: 0, b: 0, a: 1 };
    expect(toRgbString(c)).toBe("rgb(255, 0, 0)");
    expect(toHslString(c)).toBe("hsl(0, 100%, 50%)");
  });
});

describe("WCAG contrast", () => {
  it("black vs white is 21:1", () => {
    expect(contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })).toBeCloseTo(21, 0);
  });

  it("identical colors are 1:1", () => {
    expect(contrastRatio({ r: 120, g: 120, b: 120 }, { r: 120, g: 120, b: 120 })).toBeCloseTo(1, 5);
  });

  it("rates max contrast as passing every level", () => {
    const r = wcagRating(21);
    expect(r).toEqual({ aaNormal: true, aaaNormal: true, aaLarge: true, aaaLarge: true });
  });

  it("rates 1:1 as failing every level", () => {
    const r = wcagRating(1);
    expect(r).toEqual({ aaNormal: false, aaaNormal: false, aaLarge: false, aaaLarge: false });
  });
});
