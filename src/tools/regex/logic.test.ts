import { describe, it, expect } from "vitest";
import { runRegex, COMMON_PATTERNS } from "./logic";

describe("runRegex", () => {
  it("finds all global matches with correct indices", () => {
    const { matches, error } = runRegex("\\d+", "g", "a1 b22");
    expect(error).toBeNull();
    expect(matches).toHaveLength(2);
    expect(matches[0].match).toBe("1");
    expect(matches[0].index).toBe(1);
    expect(matches[1].match).toBe("22");
    expect(matches[1].index).toBe(4);
  });

  it("returns at most one match without the g flag", () => {
    const { matches } = runRegex("\\d+", "", "a1 b22");
    expect(matches).toHaveLength(1);
    expect(matches[0].match).toBe("1");
  });

  it("captures numbered groups", () => {
    const { matches } = runRegex("(\\w)(\\d)", "g", "a1 b2");
    expect(matches).toHaveLength(2);
    expect(matches[0].groups).toEqual(["a", "1"]);
    expect(matches[1].groups).toEqual(["b", "2"]);
  });

  it("captures named groups", () => {
    const { matches } = runRegex("(?<year>\\d{4})", "", "year 2026 end");
    expect(matches).toHaveLength(1);
    expect(matches[0].namedGroups.year).toBe("2026");
  });

  it("returns a non-null error for an invalid pattern", () => {
    const { matches, error } = runRegex("(", "", "abc");
    expect(error).not.toBeNull();
    expect(matches).toEqual([]);
  });

  it("respects the case-insensitive flag", () => {
    const withFlag = runRegex("abc", "gi", "ABC abc AbC");
    expect(withFlag.matches).toHaveLength(3);
    const withoutFlag = runRegex("abc", "g", "ABC abc AbC");
    expect(withoutFlag.matches).toHaveLength(1);
  });

  it("exposes a set of common presets", () => {
    const labels = COMMON_PATTERNS.map((p) => p.label);
    expect(labels).toEqual(
      expect.arrayContaining(["Email", "URL", "IPv4", "UUID", "Hex color", "ISO date"]),
    );
    // Every preset must compile to a valid RegExp.
    for (const p of COMMON_PATTERNS) {
      expect(() => new RegExp(p.pattern, p.flags)).not.toThrow();
    }
  });

  it("matches emails with the Email preset", () => {
    const email = COMMON_PATTERNS.find((p) => p.label === "Email")!;
    const { matches } = runRegex(email.pattern, email.flags, "ping a@b.com or c@d.io");
    expect(matches.map((m) => m.match)).toEqual(["a@b.com", "c@d.io"]);
  });
});
