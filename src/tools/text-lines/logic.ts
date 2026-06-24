/**
 * Composable, pure line operations over `string[]`. The UI splits input on
 * /\r?\n/ and pipes the lines through `applyPipeline`, which runs the enabled
 * operations in a fixed, sensible order. Every function here is deterministic.
 */

export interface SortOptions {
  desc?: boolean;
  caseInsensitive?: boolean;
}

/** Sort lines lexicographically. `desc` reverses; `caseInsensitive` folds case. */
export function sortLines(lines: string[], opts: SortOptions = {}): string[] {
  const { desc = false, caseInsensitive = false } = opts;
  const sorted = [...lines].sort((a, b) => {
    const x = caseInsensitive ? a.toLowerCase() : a;
    const y = caseInsensitive ? b.toLowerCase() : b;
    if (x < y) return -1;
    if (x > y) return 1;
    return 0;
  });
  return desc ? sorted.reverse() : sorted;
}

/** Remove duplicate lines, keeping the first occurrence of each. */
export function dedupeLines(lines: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const line of lines) {
    if (!seen.has(line)) {
      seen.add(line);
      out.push(line);
    }
  }
  return out;
}

/** Reverse the order of the lines. */
export function reverseOrder(lines: string[]): string[] {
  return [...lines].reverse();
}

/** Trim leading/trailing whitespace from each line. */
export function trimLines(lines: string[]): string[] {
  return lines.map((l) => l.trim());
}

/** Drop lines that are empty (or whitespace-only). */
export function removeEmpty(lines: string[]): string[] {
  return lines.filter((l) => l.trim() !== "");
}

/** Prefix each line with a 1-based number, e.g. "1. foo". */
export function addLineNumbers(lines: string[], start = 1): string[] {
  return lines.map((l, i) => `${start + i}. ${l}`);
}

/** Strip a leading "N. " / "N) " / "N\t" numbering prefix from each line. */
export function stripLineNumbers(lines: string[]): string[] {
  return lines.map((l) => l.replace(/^\s*\d+[.)]?[\s\t]+/, ""));
}

export interface PipelineOptions {
  trim?: boolean;
  removeEmpty?: boolean;
  dedupe?: boolean;
  sort?: boolean;
  sortDesc?: boolean;
  caseInsensitive?: boolean;
  reverse?: boolean;
  number?: boolean;
}

/**
 * Apply the enabled operations in a fixed order that produces predictable
 * results: clean up (trim → remove empty) → dedupe → sort → reverse → number.
 * Numbering runs last so the numbers themselves are never sorted or deduped.
 */
export function applyPipeline(text: string, opts: PipelineOptions): string {
  let lines = text.split(/\r?\n/);

  if (opts.trim) lines = trimLines(lines);
  if (opts.removeEmpty) lines = removeEmpty(lines);
  if (opts.dedupe) lines = dedupeLines(lines);
  if (opts.sort) {
    lines = sortLines(lines, {
      desc: opts.sortDesc,
      caseInsensitive: opts.caseInsensitive,
    });
  }
  if (opts.reverse) lines = reverseOrder(lines);
  if (opts.number) lines = addLineNumbers(lines);

  return lines.join("\n");
}
