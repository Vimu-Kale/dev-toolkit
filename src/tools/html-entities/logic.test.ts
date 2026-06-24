import { describe, it, expect } from "vitest";
import { encodeHtml, decodeHtml } from "./logic";

describe("html-entities: encode", () => {
  it("escapes a tag with attributes and ampersand", () => {
    expect(encodeHtml('<a href="x">A&B</a>')).toBe(
      "&lt;a href=&quot;x&quot;&gt;A&amp;B&lt;/a&gt;",
    );
  });

  it("escapes all five significant characters", () => {
    expect(encodeHtml("&")).toBe("&amp;");
    expect(encodeHtml("<")).toBe("&lt;");
    expect(encodeHtml(">")).toBe("&gt;");
    expect(encodeHtml('"')).toBe("&quot;");
    expect(encodeHtml("'")).toBe("&#39;");
  });

  it("escapes ampersands first so output is not double-encoded incorrectly", () => {
    expect(encodeHtml("a & b < c")).toBe("a &amp; b &lt; c");
  });
});

describe("html-entities: decode", () => {
  it("round-trips encoded markup", () => {
    const samples = ['<a href="x">A&B</a>', "Tom & Jerry", "5 < 6 > 4", "it's a \"test\""];
    for (const s of samples) expect(decodeHtml(encodeHtml(s))).toBe(s);
  });

  it("decodes named entities", () => {
    expect(decodeHtml("&amp;")).toBe("&");
    expect(decodeHtml("&lt;&gt;")).toBe("<>");
    expect(decodeHtml("&quot;&apos;")).toBe("\"'");
    expect(decodeHtml("&copy; &reg; &trade;")).toBe("© ® ™");
    expect(decodeHtml("a&hellip;b&mdash;c&ndash;d&euro;")).toBe("a…b—c–d€");
    expect(decodeHtml("a&nbsp;b")).toBe("a b");
  });

  it("decodes hexadecimal numeric references", () => {
    expect(decodeHtml("&#x27;")).toBe("'");
    expect(decodeHtml("&#x3C;")).toBe("<");
    expect(decodeHtml("&#x1F30D;")).toBe("🌍");
  });

  it("decodes decimal numeric references", () => {
    expect(decodeHtml("&#169;")).toBe("©");
    expect(decodeHtml("&#39;")).toBe("'");
    expect(decodeHtml("&#60;")).toBe("<");
  });

  it("is lenient: leaves unknown or malformed references untouched", () => {
    expect(decodeHtml("&unknown;")).toBe("&unknown;");
    expect(decodeHtml("100% & more")).toBe("100% & more");
    expect(decodeHtml("&amp")).toBe("&amp"); // no trailing semicolon
    expect(decodeHtml("&#xZZ;")).toBe("&#xZZ;");
    expect(() => decodeHtml("&#999999999999;")).not.toThrow();
  });
});
