import { describe, it, expect } from "vitest";
import { diffJson, summarize, deepEqual } from "./logic";

describe("json-diff", () => {
  it("reports no diffs for equal objects regardless of key order", () => {
    expect(diffJson({ a: 1, b: 2 }, { b: 2, a: 1 })).toEqual([]);
  });

  it("detects added, removed and changed leaves", () => {
    const entries = diffJson({ a: 1, b: 2 }, { a: 9, c: 3 });
    const s = summarize(entries);
    expect(s).toEqual({ added: 1, removed: 1, changed: 1 });
    expect(entries.find((e) => e.kind === "changed")).toMatchObject({
      path: "$.a",
      left: 1,
      right: 9,
    });
  });

  it("recurses into nested structures with array paths", () => {
    const entries = diffJson({ x: { y: [1, 2] } }, { x: { y: [1, 3] } });
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ path: "$.x.y[1]", kind: "changed", left: 2, right: 3 });
  });

  it("treats a type change as a single change", () => {
    const entries = diffJson({ a: 1 }, { a: "1" });
    expect(entries).toEqual([{ path: "$.a", kind: "changed", left: 1, right: "1" }]);
  });

  it("deepEqual handles arrays and nesting", () => {
    expect(deepEqual([1, { a: 2 }], [1, { a: 2 }])).toBe(true);
    expect(deepEqual([1, 2], [2, 1])).toBe(false);
  });
});
