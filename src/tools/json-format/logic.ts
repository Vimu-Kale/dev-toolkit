export interface JsonParseError {
  message: string;
  line: number;
  column: number;
  position: number;
}

export type JsonParseResult =
  | { ok: true; value: unknown }
  | { ok: false; error: JsonParseError };

function lineColFromPosition(text: string, position: number): { line: number; column: number } {
  let line = 1;
  let column = 1;
  const limit = Math.min(position, text.length);
  for (let i = 0; i < limit; i++) {
    if (text[i] === "\n") {
      line++;
      column = 1;
    } else {
      column++;
    }
  }
  return { line, column };
}

/** Parse JSON, returning either the value or a precise, located error. */
export function parseJson(text: string): JsonParseResult {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (e) {
    const raw = (e as Error).message;
    // V8 includes "(line L column C)" on newer runtimes, and/or "position N".
    const lc = /line (\d+) column (\d+)/.exec(raw);
    const posMatch = /position (\d+)/.exec(raw);
    const position = posMatch ? Number(posMatch[1]) : 0;
    let line: number;
    let column: number;
    if (lc) {
      line = Number(lc[1]);
      column = Number(lc[2]);
    } else {
      ({ line, column } = lineColFromPosition(text, position));
    }
    const clean = raw.replace(/ in JSON.*/, "").replace(/\s*\(line.*\)/, "");
    return {
      ok: false,
      error: { message: clean, line, column, position },
    };
  }
}

export function formatJson(value: unknown, indent: number | string): string {
  return JSON.stringify(value, null, indent);
}

export function minifyJson(value: unknown): string {
  return JSON.stringify(value);
}

/** Recursively sort object keys alphabetically (arrays keep their order). */
export function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value && typeof value === "object") {
    return Object.keys(value as Record<string, unknown>)
      .sort((a, b) => a.localeCompare(b))
      .reduce<Record<string, unknown>>((acc, key) => {
        acc[key] = sortKeysDeep((value as Record<string, unknown>)[key]);
        return acc;
      }, {});
  }
  return value;
}

/** Human description of the top-level JSON value. */
export function describeJson(value: unknown): string {
  if (Array.isArray(value)) return `array · ${value.length} items`;
  if (value === null) return "null";
  if (typeof value === "object") return `object · ${Object.keys(value).length} keys`;
  return typeof value;
}
