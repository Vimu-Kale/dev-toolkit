import { describe, it, expect } from "vitest";
import {
  generatePassword,
  generatePassphrase,
  estimateEntropyBits,
  estimatePassphraseEntropyBits,
  strengthLabel,
  characterPool,
  WORDLIST,
  LOWERCASE,
  UPPERCASE,
  NUMBERS,
  SYMBOLS,
  type PasswordOptions,
} from "./logic";

const base: PasswordOptions = {
  length: 20,
  lowercase: true,
  uppercase: true,
  numbers: true,
  symbols: true,
  avoidAmbiguous: false,
};

describe("generatePassword", () => {
  it("respects the requested length", () => {
    for (const length of [8, 16, 32, 64]) {
      expect(generatePassword({ ...base, length })).toHaveLength(length);
    }
  });

  it("includes at least one char from every enabled class", () => {
    // Run several times since selection is random.
    for (let i = 0; i < 50; i++) {
      const pw = generatePassword(base);
      expect(/[a-z]/.test(pw)).toBe(true);
      expect(/[A-Z]/.test(pw)).toBe(true);
      expect(/[0-9]/.test(pw)).toBe(true);
      expect(/[^a-zA-Z0-9]/.test(pw)).toBe(true);
    }
  });

  it("only emits characters from the enabled pool (reject-sampling)", () => {
    const opts: PasswordOptions = { ...base, symbols: false, uppercase: false };
    const allowed = new Set([...characterPool(opts)]);
    for (let i = 0; i < 50; i++) {
      for (const ch of generatePassword(opts)) {
        expect(allowed.has(ch)).toBe(true);
      }
    }
  });

  it("excludes a disabled class entirely", () => {
    const opts: PasswordOptions = { ...base, numbers: false, symbols: false };
    for (let i = 0; i < 50; i++) {
      const pw = generatePassword(opts);
      expect(/[0-9]/.test(pw)).toBe(false);
      expect(/[^a-zA-Z]/.test(pw)).toBe(false);
    }
  });

  it("omits ambiguous characters when requested", () => {
    const opts: PasswordOptions = { ...base, avoidAmbiguous: true, length: 64 };
    for (let i = 0; i < 30; i++) {
      const pw = generatePassword(opts);
      expect(/[O0oIl1|`'"]/.test(pw)).toBe(false);
    }
  });

  it("throws when no character set is enabled", () => {
    expect(() =>
      generatePassword({
        ...base,
        lowercase: false,
        uppercase: false,
        numbers: false,
        symbols: false,
      }),
    ).toThrow();
  });
});

describe("generatePassphrase", () => {
  it("produces the requested number of words", () => {
    for (const count of [3, 4, 6]) {
      const phrase = generatePassphrase(count, "-");
      expect(phrase.split("-")).toHaveLength(count);
    }
  });

  it("only uses words from the built-in wordlist", () => {
    const set = new Set(WORDLIST);
    for (let i = 0; i < 30; i++) {
      for (const w of generatePassphrase(5, " ").split(" ")) {
        expect(set.has(w)).toBe(true);
      }
    }
  });

  it("honours a custom separator", () => {
    expect(generatePassphrase(4, ".").split(".")).toHaveLength(4);
  });
});

describe("estimateEntropyBits", () => {
  it("increases with length", () => {
    const short = estimateEntropyBits({ ...base, length: 8 });
    const long = estimateEntropyBits({ ...base, length: 32 });
    expect(long).toBeGreaterThan(short);
  });

  it("increases as more character classes are enabled", () => {
    const lowerOnly = estimateEntropyBits({
      ...base,
      uppercase: false,
      numbers: false,
      symbols: false,
    });
    const all = estimateEntropyBits(base);
    expect(all).toBeGreaterThan(lowerOnly);
  });

  it("matches length * log2(poolSize)", () => {
    const opts: PasswordOptions = {
      ...base,
      uppercase: false,
      symbols: false,
    }; // lowercase + numbers = 36
    const expected = 20 * Math.log2(LOWERCASE.length + NUMBERS.length);
    expect(estimateEntropyBits(opts)).toBeCloseTo(expected, 6);
  });

  it("infers the pool from a concrete password string", () => {
    const full = "Aa1!".repeat(5); // all four classes, length 20
    const expected =
      20 * Math.log2(LOWERCASE.length + UPPERCASE.length + NUMBERS.length + SYMBOLS.length);
    expect(estimateEntropyBits(full)).toBeCloseTo(expected, 6);
  });

  it("returns 0 for empty input", () => {
    expect(estimateEntropyBits("")).toBe(0);
    expect(estimateEntropyBits({ ...base, length: 0 })).toBe(0);
  });
});

describe("estimatePassphraseEntropyBits", () => {
  it("scales with the number of words", () => {
    expect(estimatePassphraseEntropyBits(6)).toBeGreaterThan(
      estimatePassphraseEntropyBits(3),
    );
    expect(estimatePassphraseEntropyBits(4)).toBeCloseTo(4 * Math.log2(WORDLIST.length), 6);
  });
});

describe("strengthLabel", () => {
  it("buckets entropy into the expected labels", () => {
    expect(strengthLabel(20)).toBe("Weak");
    expect(strengthLabel(60)).toBe("Fair");
    expect(strengthLabel(90)).toBe("Strong");
    expect(strengthLabel(128)).toBe("Excellent");
  });
});
