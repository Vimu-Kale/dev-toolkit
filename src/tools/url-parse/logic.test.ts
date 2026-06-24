import { describe, it, expect } from "vitest";
import { parseUrl } from "./logic";

const SAMPLE = "https://user:pass@api.example.com:8443/v1/search?q=devkit&tag=a&tag=b#section";

describe("url-parse", () => {
  it("parses the core components of the sample URL", () => {
    const r = parseUrl(SAMPLE);
    expect(r.protocol).toBe("https:");
    expect(r.hostname).toBe("api.example.com");
    expect(r.port).toBe("8443");
    expect(r.pathname).toBe("/v1/search");
    expect(r.hash).toBe("#section");
    expect(r.origin).toBe("https://api.example.com:8443");
  });

  it("extracts userinfo", () => {
    const r = parseUrl(SAMPLE);
    expect(r.username).toBe("user");
    expect(r.password).toBe("pass");
  });

  it("returns query params, preserving duplicate keys in order", () => {
    const r = parseUrl(SAMPLE);
    expect(r.params).toContainEqual({ key: "q", value: "devkit" });
    const tags = r.params.filter((p) => p.key === "tag");
    expect(tags).toEqual([
      { key: "tag", value: "a" },
      { key: "tag", value: "b" },
    ]);
  });

  it("trims surrounding whitespace before parsing", () => {
    const r = parseUrl("  https://example.com/path  ");
    expect(r.hostname).toBe("example.com");
    expect(r.pathname).toBe("/path");
  });

  it("throws a clear error on input without a scheme", () => {
    expect(() => parseUrl("example.com/foo")).toThrow(/include a scheme like https:\/\//);
  });

  it("throws on empty / nonsense input", () => {
    expect(() => parseUrl("")).toThrow(/Not a valid URL/);
    expect(() => parseUrl("::::")).toThrow(/Not a valid URL/);
  });
});
