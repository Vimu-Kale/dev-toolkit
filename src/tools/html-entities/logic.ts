/**
 * HTML entity encoding / decoding.
 *
 * `encodeHtml` escapes the five characters that are significant in HTML markup
 * so a string can be safely interpolated into element text or an attribute.
 *
 * `decodeHtml` is deliberately lenient: it resolves a useful set of named
 * entities plus any numeric reference (`&#NN;` / `&#xHH;`) and leaves anything
 * it doesn't recognise untouched — it never throws.
 *
 * Pure and deterministic.
 */

/** Escape `& < > " '` for safe insertion into HTML text or attributes. */
export function encodeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Named entities we resolve on decode (the common, useful set). */
const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  copy: "©",
  reg: "®",
  trade: "™",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  euro: "€",
};

/**
 * Decode HTML entities — named (`&amp;`), decimal (`&#169;`) and hexadecimal
 * (`&#x27;`). Unknown or malformed references are left verbatim. Never throws.
 */
export function decodeHtml(s: string): string {
  return s.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z][a-zA-Z0-9]*);/g, (match, body: string) => {
    if (body[0] === "#") {
      const codePoint =
        body[1] === "x" || body[1] === "X"
          ? parseInt(body.slice(2), 16)
          : parseInt(body.slice(1), 10);
      if (!Number.isFinite(codePoint) || codePoint < 0 || codePoint > 0x10ffff) {
        return match;
      }
      try {
        return String.fromCodePoint(codePoint);
      } catch {
        return match;
      }
    }
    const named = NAMED_ENTITIES[body];
    return named !== undefined ? named : match;
  });
}
