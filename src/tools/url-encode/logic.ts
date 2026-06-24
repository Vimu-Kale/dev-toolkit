/**
 * URL encoding primitives. Two flavours:
 *  - "component": encodeURIComponent / decodeURIComponent — escapes reserved
 *    characters (`?`, `&`, `=`, `/`, `#`, …) so a value is safe inside a query
 *    parameter or path segment.
 *  - "full": encodeURI / decodeURI — leaves the reserved URL syntax intact and
 *    only escapes characters illegal in a URL (spaces, most unicode, …).
 *
 * Pure and deterministic. Decoding throws a clear error on malformed
 * percent-escapes (e.g. `%ZZ` or a dangling `%`).
 */

/** Percent-encode a URI component (values inside a query or path segment). */
export function encodeComponent(text: string): string {
  return encodeURIComponent(text);
}

/** Decode a percent-encoded URI component. Throws on malformed input. */
export function decodeComponent(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    throw new Error("Invalid percent-encoding");
  }
}

/** Percent-encode a full URL, preserving reserved URL syntax. */
export function encodeFull(text: string): string {
  return encodeURI(text);
}

/** Decode a percent-encoded full URL. Throws on malformed input. */
export function decodeFull(text: string): string {
  try {
    return decodeURI(text);
  } catch {
    throw new Error("Invalid percent-encoding");
  }
}
