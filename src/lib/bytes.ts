/**
 * Byte / encoding primitives shared by the encoding + crypto tools.
 * Pure and deterministic — every function here is unit-tested.
 */

const encoder = new TextEncoder();

/**
 * Bytes guaranteed to be backed by a (non-shared) ArrayBuffer — the exact
 * shape Web Crypto's BufferSource requires under TS 5.7+'s generic typed
 * arrays. All producers here return this so crypto.ts stays cast-free.
 */
export type Bytes = Uint8Array<ArrayBuffer>;

export function textToBytes(text: string): Bytes {
  return encoder.encode(text) as Bytes;
}

export function bytesToText(bytes: Uint8Array): string {
  // Non-fatal: lets us show best-effort output for arbitrary binary.
  return new TextDecoder("utf-8").decode(bytes);
}

export function bytesToUtf8Strict(bytes: Uint8Array): string {
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

/** Standard Base64 of raw bytes. */
export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

const B64_CHARS = /^[A-Za-z0-9+/]*={0,2}$/;

/**
 * Decode standard or URL-safe Base64 to bytes. Throws a precise error pointing
 * at the first invalid character so tools can surface "Invalid Base64 at N".
 */
export function base64ToBytes(input: string): Bytes {
  const compact = input.replace(/\s+/g, "");
  // Normalise URL-safe alphabet, then re-pad.
  let normalised = compact.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalised.length % 4;
  if (pad === 1) {
    throw new Error("Invalid Base64: length is not a multiple of 4.");
  }
  if (pad) normalised += "=".repeat(4 - pad);

  if (!B64_CHARS.test(normalised)) {
    const idx = [...normalised].findIndex((c) => !/[A-Za-z0-9+/=]/.test(c));
    const original = [...compact][idx] ?? "?";
    throw new Error(`Invalid Base64 character "${original}" at position ${idx}.`);
  }

  const binary = atob(normalised);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function toBase64Url(b64: string): string {
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function bytesToBase64Url(bytes: Uint8Array): string {
  return toBase64Url(bytesToBase64(bytes));
}

export function bytesToHex(bytes: Uint8Array, separator = ""): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(separator);
}

export function hexToBytes(hex: string): Bytes {
  const clean = hex.replace(/^0x/i, "").replace(/[\s:_-]/g, "");
  if (clean.length % 2 !== 0) throw new Error("Hex string must have an even number of digits.");
  const idx = [...clean].findIndex((c) => !/[0-9a-fA-F]/.test(c));
  if (idx !== -1) throw new Error(`Invalid hex character "${clean[idx]}" at position ${idx}.`);
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(clean.substr(i * 2, 2), 16);
  }
  return bytes;
}

/** Concatenate byte arrays. */
export function concatBytes(...arrays: Uint8Array[]): Bytes {
  const total = arrays.reduce((n, a) => n + a.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const a of arrays) {
    out.set(a, offset);
    offset += a.length;
  }
  return out;
}
