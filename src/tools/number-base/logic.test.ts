import { describe, it, expect } from "vitest";
import { parseInBase, toBase, convertAll } from "./logic";

describe("number-base: toBase", () => {
  it("converts 255 decimal to ff hex", () => {
    expect(toBase(255n, 16)).toBe("ff");
  });

  it("renders base 36 of 1295 as zz", () => {
    expect(toBase(1295n, 36)).toBe("zz");
  });

  it("renders zero in every base", () => {
    expect(toBase(0n, 2)).toBe("0");
    expect(toBase(0n, 10)).toBe("0");
    expect(toBase(0n, 36)).toBe("0");
  });

  it("renders negative numbers with a leading minus", () => {
    expect(toBase(-255n, 16)).toBe("-ff");
    expect(toBase(-10n, 2)).toBe("-1010");
  });

  it("rejects out-of-range bases", () => {
    expect(() => toBase(5n, 1)).toThrow(/between 2 and 36/);
    expect(() => toBase(5n, 37)).toThrow(/between 2 and 36/);
  });
});

describe("number-base: parseInBase", () => {
  it("parses 11111111 binary as 255", () => {
    expect(parseInBase("11111111", 2)).toBe(255n);
  });

  it("parses ff hex as 255 (case-insensitive)", () => {
    expect(parseInBase("ff", 16)).toBe(255n);
    expect(parseInBase("FF", 16)).toBe(255n);
  });

  it("parses zz base 36 as 1295", () => {
    expect(parseInBase("zz", 36)).toBe(1295n);
  });

  it("parses zero", () => {
    expect(parseInBase("0", 2)).toBe(0n);
    expect(parseInBase("0", 16)).toBe(0n);
  });

  it("parses negative numbers", () => {
    expect(parseInBase("-ff", 16)).toBe(-255n);
    expect(parseInBase("-1010", 2)).toBe(-10n);
  });

  it("throws a precise error naming the invalid digit", () => {
    expect(() => parseInBase("12", 2)).toThrow(/Invalid digit "2" for base 2/);
    expect(() => parseInBase("1g", 16)).toThrow(/Invalid digit "g" for base 16/);
    expect(() => parseInBase("xyz", 10)).toThrow(/Invalid digit "x" for base 10/);
  });

  it("rejects empty input", () => {
    expect(() => parseInBase("", 10)).toThrow(/Enter a value/);
    expect(() => parseInBase("   ", 10)).toThrow(/Enter a value/);
    expect(() => parseInBase("-", 10)).toThrow(/Enter a value/);
  });

  it("rejects out-of-range bases", () => {
    expect(() => parseInBase("10", 1)).toThrow(/between 2 and 36/);
    expect(() => parseInBase("10", 37)).toThrow(/between 2 and 36/);
  });
});

describe("number-base: convertAll", () => {
  it("converts 255 decimal across all bases (hex lowercase)", () => {
    expect(convertAll("255", 10)).toEqual({
      binary: "11111111",
      octal: "377",
      decimal: "255",
      hex: "ff",
    });
  });

  it("round-trips through any base", () => {
    const all = convertAll("11111111", 2);
    expect(all.decimal).toBe("255");
    expect(parseInBase(all.hex, 16)).toBe(255n);
    expect(parseInBase(all.octal, 8)).toBe(255n);
  });

  it("handles very large integers losslessly (beyond Number.MAX_SAFE_INTEGER)", () => {
    const big = "9007199254740993"; // 2^53 + 1
    expect(convertAll(big, 10).decimal).toBe(big);
    expect(convertAll(big, 10).hex).toBe("20000000000001");
  });

  it("handles zero and negatives", () => {
    expect(convertAll("0", 10)).toEqual({ binary: "0", octal: "0", decimal: "0", hex: "0" });
    expect(convertAll("-255", 10).hex).toBe("-ff");
  });
});
