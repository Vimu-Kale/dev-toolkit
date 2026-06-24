import { describe, it, expect } from "vitest";
import { countText } from "./logic";

describe("countText", () => {
  it("counts a simple sentence", () => {
    const c = countText("Hello world.");
    expect(c.words).toBe(2);
    expect(c.characters).toBe(12);
    expect(c.sentences).toBe(1);
  });

  it("counts multibyte text by bytes vs characters", () => {
    const c = countText("café 🌍");
    expect(c.bytes).toBeGreaterThan(c.characters);
    // "café 🌍" → 7 UTF-16 code units (the emoji is a surrogate pair = 2)
    expect(c.characters).toBe(7);
    // "café"(5) + " "(1) + 🌍(4) = 10 UTF-8 bytes
    expect(c.bytes).toBe(10);
  });

  it("returns all zeros for the empty string", () => {
    expect(countText("")).toEqual({
      characters: 0,
      charactersNoSpaces: 0,
      words: 0,
      lines: 0,
      sentences: 0,
      paragraphs: 0,
      bytes: 0,
    });
  });

  it("counts paragraphs separated by blank lines", () => {
    const text = "First para.\nStill first.\n\nSecond para.\n\n\nThird.";
    const c = countText(text);
    expect(c.paragraphs).toBe(3);
  });

  it("counts characters excluding whitespace", () => {
    const c = countText("a b\tc\n");
    expect(c.characters).toBe(6);
    expect(c.charactersNoSpaces).toBe(3);
  });

  it("counts lines as newlines + 1 for non-empty text", () => {
    expect(countText("a\nb\nc").lines).toBe(3);
    expect(countText("single").lines).toBe(1);
  });

  it("treats multiple terminal punctuation as one sentence", () => {
    expect(countText("Really?! Yes...").sentences).toBe(2);
  });
});
