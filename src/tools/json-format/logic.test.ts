import { describe, it, expect } from "vitest";
import { parseJson, formatJson, minifyJson, sortKeysDeep } from "./logic";

describe("json-format", () => {
  it("parses valid JSON", () => {
    const r = parseJson('{"a":1,"b":[2,3]}');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toEqual({ a: 1, b: [2, 3] });
  });

  it("reports a located error for invalid JSON", () => {
    const r = parseJson('{\n  "a": 1,\n  "b": ,\n}');
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.line).toBeGreaterThanOrEqual(1);
      expect(r.error.message).toBeTruthy();
    }
  });

  it("pretty-prints with the given indent", () => {
    expect(formatJson({ a: 1 }, 2)).toBe('{\n  "a": 1\n}');
  });

  it("minifies", () => {
    expect(minifyJson({ a: 1, b: [2, 3] })).toBe('{"a":1,"b":[2,3]}');
  });

  it("sorts keys deeply, preserving array order", () => {
    const input = { b: 1, a: { z: 1, y: [3, 2, 1] } };
    expect(JSON.stringify(sortKeysDeep(input))).toBe('{"a":{"y":[3,2,1],"z":1},"b":1}');
  });
});
