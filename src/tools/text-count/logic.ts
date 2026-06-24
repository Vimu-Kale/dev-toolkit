import { textToBytes } from "@/src/lib/bytes";

/**
 * Text statistics computed in a single pass. Pure and deterministic — the UI
 * recomputes this on every keystroke via useMemo.
 */
export interface TextCounts {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  lines: number;
  sentences: number;
  paragraphs: number;
  bytes: number;
}

export function countText(text: string): TextCounts {
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, "").length;
  const bytes = textToBytes(text).length;

  // Words: runs of non-whitespace characters.
  const words = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;

  // Lines: number of newlines + 1 for any non-empty text; 0 for empty string.
  const lines = text === "" ? 0 : text.split("\n").length;

  // Sentences: groups of terminal punctuation [.!?]+ act as one delimiter.
  const sentences = (text.match(/[.!?]+/g) ?? []).length;

  // Paragraphs: non-empty blocks separated by one or more blank lines.
  const paragraphs = text.trim() === "" ? 0 : text.trim().split(/\n\s*\n/).filter((p) => p.trim() !== "").length;

  return { characters, charactersNoSpaces, words, lines, sentences, paragraphs, bytes };
}
