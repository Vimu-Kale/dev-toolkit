import { describe, it, expect } from "vitest";
import { encodeComponent, decodeComponent, encodeFull, decodeFull } from "./logic";

describe("url-encode: component", () => {
  it("round-trips arbitrary text", () => {
    const samples = ["", "hello", "a b c", "name=value&x=y", "/path/to/thing?q=1#frag"];
    for (const s of samples) expect(decodeComponent(encodeComponent(s))).toBe(s);
  });

  it("escapes reserved characters", () => {
    expect(encodeComponent("?")).toBe("%3F");
    expect(encodeComponent("&")).toBe("%26");
    expect(encodeComponent("=")).toBe("%3D");
    expect(encodeComponent("/")).toBe("%2F");
    expect(encodeComponent("#")).toBe("%23");
  });

  it("encodes spaces as %20", () => {
    expect(encodeComponent("a b")).toBe("a%20b");
  });

  it("encodes multibyte unicode", () => {
    expect(encodeComponent("café")).toBe("caf%C3%A9");
    expect(encodeComponent("🌍")).toBe("%F0%9F%8C%8D");
    expect(decodeComponent(encodeComponent("héllo 🌍"))).toBe("héllo 🌍");
  });

  it("throws a clear error on malformed percent-encoding", () => {
    expect(() => decodeComponent("%ZZ")).toThrow(/Invalid percent-encoding/);
    expect(() => decodeComponent("%E0%A4%A")).toThrow(/Invalid percent-encoding/);
    expect(() => decodeComponent("100%")).toThrow(/Invalid percent-encoding/);
  });
});

describe("url-encode: full URL", () => {
  it("round-trips a full URL", () => {
    const url = "https://example.com/a path/?q=hello world&x=1";
    expect(decodeFull(encodeFull(url))).toBe(url);
  });

  it("preserves reserved URL syntax (differs from component)", () => {
    const url = "https://example.com/p?q=1&x=2";
    // encodeURI leaves ? & = / : intact …
    expect(encodeFull(url)).toBe("https://example.com/p?q=1&x=2");
    // … whereas encodeURIComponent escapes them.
    expect(encodeComponent(url)).toContain("%3A");
    expect(encodeComponent(url)).toContain("%2F");
    expect(encodeComponent(url)).toContain("%3F");
    expect(encodeComponent(url)).toContain("%26");
  });

  it("encodes spaces and unicode in a full URL", () => {
    expect(encodeFull("https://x.test/a b")).toBe("https://x.test/a%20b");
    expect(encodeFull("https://x.test/café")).toBe("https://x.test/caf%C3%A9");
  });

  it("throws a clear error on malformed percent-encoding", () => {
    expect(() => decodeFull("%ZZ")).toThrow(/Invalid percent-encoding/);
    expect(() => decodeFull("https://x.test/%")).toThrow(/Invalid percent-encoding/);
  });
});
