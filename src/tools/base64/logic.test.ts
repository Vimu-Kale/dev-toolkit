import { describe, it, expect } from "vitest";
import { encodeBase64, decodeBase64 } from "./logic";

describe("base64", () => {
  it("encodes ASCII", () => {
    expect(encodeBase64("hello")).toBe("aGVsbG8=");
  });

  it("round-trips arbitrary text", () => {
    const samples = ["", "a", "hello world", "The quick brown fox.", "12345!@#$%"];
    for (const s of samples) expect(decodeBase64(encodeBase64(s))).toBe(s);
  });

  it("round-trips multibyte unicode", () => {
    const s = "héllo 🌍 — café";
    expect(decodeBase64(encodeBase64(s))).toBe(s);
  });

  it("produces URL-safe output without padding or +/", () => {
    const out = encodeBase64("subjects?_d=qux", true);
    expect(out).not.toMatch(/[+/=]/);
  });

  it("decodes both URL-safe and standard alphabets", () => {
    const original = "+/ test ?& chars";
    const url = encodeBase64(original, true);
    const std = encodeBase64(original, false);
    expect(url).not.toMatch(/[+/=]/); // url-safe alphabet, no padding
    expect(decodeBase64(url)).toBe(original);
    expect(decodeBase64(std)).toBe(original);
  });

  it("ignores whitespace in input", () => {
    expect(decodeBase64("aGVs\nbG8=")).toBe("hello");
  });

  it("throws a precise error on an invalid character", () => {
    expect(() => decodeBase64("aGVsbG8*")).toThrow(/Invalid Base64/);
  });

  it("throws on impossible length", () => {
    expect(() => decodeBase64("a")).toThrow(/multiple of 4/);
  });
});
