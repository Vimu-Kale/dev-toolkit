import { describe, it, expect } from "vitest";
import {
  tokenize,
  toCase,
  toCamelCase,
  toPascalCase,
  toSnakeCase,
  toKebabCase,
  toConstantCase,
  toTitleCase,
  CASES,
} from "./logic";

describe("tokenize", () => {
  it("splits common separators to the same tokens", () => {
    const expected = ["hello", "world"];
    expect(tokenize("hello world")).toEqual(expected);
    expect(tokenize("helloWorld")).toEqual(expected);
    expect(tokenize("hello_world")).toEqual(expected);
    expect(tokenize("hello-world")).toEqual(expected);
    expect(tokenize("hello.world")).toEqual(expected);
    expect(tokenize("HelloWorld")).toEqual(expected);
  });

  it("handles acronym boundaries", () => {
    expect(tokenize("HTMLParser")).toEqual(["html", "parser"]);
    expect(tokenize("parseHTML")).toEqual(["parse", "html"]);
  });

  it("handles digit boundaries (fooBar2Baz)", () => {
    expect(tokenize("fooBar2Baz")).toEqual(["foo", "bar", "2", "baz"]);
  });

  it("collapses repeated separators and empty edges", () => {
    expect(tokenize("  hello__world--foo  ")).toEqual(["hello", "world", "foo"]);
    expect(tokenize("")).toEqual([]);
  });
});

describe("case converters", () => {
  it("camelCase", () => {
    expect(toCamelCase("hello world")).toBe("helloWorld");
  });

  it("PascalCase", () => {
    expect(toPascalCase("hello world")).toBe("HelloWorld");
  });

  it("snake_case", () => {
    expect(toSnakeCase("hello world")).toBe("hello_world");
  });

  it("kebab-case", () => {
    expect(toKebabCase("hello world")).toBe("hello-world");
  });

  it("CONSTANT_CASE", () => {
    expect(toConstantCase("hello world")).toBe("HELLO_WORLD");
  });

  it("Title Case", () => {
    expect(toTitleCase("hello world")).toBe("Hello World");
  });

  it("converts fooBar2Baz across styles", () => {
    expect(toCamelCase("fooBar2Baz")).toBe("fooBar2Baz");
    expect(toSnakeCase("fooBar2Baz")).toBe("foo_bar_2_baz");
    expect(toConstantCase("fooBar2Baz")).toBe("FOO_BAR_2_BAZ");
  });
});

describe("toCase", () => {
  it("dispatches to every registered style", () => {
    for (const c of CASES) {
      expect(typeof toCase("hello world", c.id)).toBe("string");
    }
    expect(toCase("hello world", "constant")).toBe("HELLO_WORLD");
    expect(toCase("hello world", "dot")).toBe("hello.world");
    expect(toCase("Hello World", "sentence")).toBe("Hello world");
    expect(toCase("Hello World", "upper")).toBe("HELLO WORLD");
    expect(toCase("Hello World", "lower")).toBe("hello world");
  });
});
