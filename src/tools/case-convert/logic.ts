/**
 * Case conversion primitives. Everything is built on a single `tokenize`
 * pass that splits arbitrary identifier-ish text into lowercase word tokens,
 * which the individual case styles then recombine. Pure and deterministic.
 */

/**
 * Split input into word tokens, handling:
 *  - explicit separators: spaces, underscores, hyphens, dots
 *  - camelCase / PascalCase boundaries ("fooBar" → foo, Bar)
 *  - acronym boundaries ("HTMLParser" → HTML, Parser)
 *  - letter↔digit boundaries ("foo2bar" → foo, 2, bar)
 * Tokens are returned lowercased so converters can re-case them uniformly.
 */
export function tokenize(input: string): string[] {
  if (!input) return [];

  // Insert spaces at the meaningful boundaries, then split on whitespace and
  // the explicit separators.
  const spaced = input
    // lower/digit followed by an upper → "fooBar" => "foo Bar"
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    // run of uppers followed by upper+lower → "HTMLParser" => "HTML Parser"
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    // letter followed by digit → "foo2" => "foo 2"
    .replace(/([A-Za-z])([0-9])/g, "$1 $2")
    // digit followed by letter → "2baz" => "2 baz"
    .replace(/([0-9])([A-Za-z])/g, "$1 $2");

  return spaced
    .split(/[\s._-]+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
}

const cap = (w: string): string => (w ? w[0].toUpperCase() + w.slice(1) : w);

export function toCamelCase(input: string): string {
  const t = tokenize(input);
  return t.map((w, i) => (i === 0 ? w : cap(w))).join("");
}

export function toPascalCase(input: string): string {
  return tokenize(input).map(cap).join("");
}

export function toSnakeCase(input: string): string {
  return tokenize(input).join("_");
}

export function toKebabCase(input: string): string {
  return tokenize(input).join("-");
}

export function toConstantCase(input: string): string {
  return tokenize(input)
    .map((w) => w.toUpperCase())
    .join("_");
}

export function toDotCase(input: string): string {
  return tokenize(input).join(".");
}

export function toTitleCase(input: string): string {
  return tokenize(input).map(cap).join(" ");
}

export function toSentenceCase(input: string): string {
  const t = tokenize(input);
  return t.map((w, i) => (i === 0 ? cap(w) : w)).join(" ");
}

export function toLowerCase(input: string): string {
  return tokenize(input).join(" ");
}

export function toUpperCase(input: string): string {
  return tokenize(input)
    .map((w) => w.toUpperCase())
    .join(" ");
}

export type CaseId =
  | "camel"
  | "pascal"
  | "snake"
  | "kebab"
  | "constant"
  | "dot"
  | "title"
  | "sentence"
  | "lower"
  | "upper";

const CONVERTERS: Record<CaseId, (input: string) => string> = {
  camel: toCamelCase,
  pascal: toPascalCase,
  snake: toSnakeCase,
  kebab: toKebabCase,
  constant: toConstantCase,
  dot: toDotCase,
  title: toTitleCase,
  sentence: toSentenceCase,
  lower: toLowerCase,
  upper: toUpperCase,
};

/** The ordered list of supported cases, for UI rendering. */
export const CASES: { id: CaseId; label: string }[] = [
  { id: "camel", label: "camelCase" },
  { id: "pascal", label: "PascalCase" },
  { id: "snake", label: "snake_case" },
  { id: "kebab", label: "kebab-case" },
  { id: "constant", label: "CONSTANT_CASE" },
  { id: "dot", label: "dot.case" },
  { id: "title", label: "Title Case" },
  { id: "sentence", label: "Sentence case" },
  { id: "lower", label: "lowercase" },
  { id: "upper", label: "UPPERCASE" },
];

/** Convert `input` to the named case style. */
export function toCase(input: string, style: CaseId): string {
  return CONVERTERS[style](input);
}
