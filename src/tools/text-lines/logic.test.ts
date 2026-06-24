import { describe, it, expect } from "vitest";
import {
  sortLines,
  dedupeLines,
  reverseOrder,
  trimLines,
  removeEmpty,
  addLineNumbers,
  stripLineNumbers,
  applyPipeline,
} from "./logic";

describe("dedupeLines", () => {
  it("removes duplicates preserving first occurrence", () => {
    expect(dedupeLines(["b", "a", "b", "c", "a"])).toEqual(["b", "a", "c"]);
  });
});

describe("sortLines", () => {
  it("sorts ascending by default", () => {
    expect(sortLines(["c", "a", "b"])).toEqual(["a", "b", "c"]);
  });

  it("sorts descending", () => {
    expect(sortLines(["c", "a", "b"], { desc: true })).toEqual(["c", "b", "a"]);
  });

  it("folds case when caseInsensitive", () => {
    expect(sortLines(["b", "A", "c"], { caseInsensitive: true })).toEqual(["A", "b", "c"]);
  });

  it("does not mutate the input", () => {
    const input = ["c", "a", "b"];
    sortLines(input);
    expect(input).toEqual(["c", "a", "b"]);
  });
});

describe("reverseOrder", () => {
  it("reverses the lines", () => {
    expect(reverseOrder(["a", "b", "c"])).toEqual(["c", "b", "a"]);
  });
});

describe("trimLines", () => {
  it("trims whitespace from each line", () => {
    expect(trimLines(["  foo ", "\tbar\t"])).toEqual(["foo", "bar"]);
  });
});

describe("removeEmpty", () => {
  it("removes empty and whitespace-only lines", () => {
    expect(removeEmpty(["foo", "", "  ", "bar"])).toEqual(["foo", "bar"]);
  });
});

describe("addLineNumbers / stripLineNumbers", () => {
  it("formats as '1. foo'", () => {
    expect(addLineNumbers(["foo", "bar"])).toEqual(["1. foo", "2. bar"]);
  });

  it("honours a custom start", () => {
    expect(addLineNumbers(["foo"], 5)).toEqual(["5. foo"]);
  });

  it("round-trips with stripLineNumbers", () => {
    expect(stripLineNumbers(addLineNumbers(["foo", "bar"]))).toEqual(["foo", "bar"]);
  });
});

describe("applyPipeline", () => {
  it("applies enabled ops in a fixed order", () => {
    const out = applyPipeline("  b\n a \nb\n\nc", {
      trim: true,
      removeEmpty: true,
      dedupe: true,
      sort: true,
    });
    expect(out).toBe("a\nb\nc");
  });

  it("numbers last so numbers aren't sorted", () => {
    expect(applyPipeline("b\na", { sort: true, number: true })).toBe("1. a\n2. b");
  });

  it("returns input unchanged when no ops are enabled", () => {
    expect(applyPipeline("b\na", {})).toBe("b\na");
  });
});
