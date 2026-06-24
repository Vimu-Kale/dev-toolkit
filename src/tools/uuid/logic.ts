/**
 * UUID + NanoID generation, all backed by the CSPRNG (`crypto.getRandomValues`
 * / `crypto.randomUUID`). No `Math.random` anywhere — these are meant to be
 * collision-resistant identifiers.
 */

/** Fill an array of `n` random bytes from the platform CSPRNG. */
function randomBytes(n: number): Uint8Array {
  const bytes = new Uint8Array(n);
  crypto.getRandomValues(bytes);
  return bytes;
}

const HEX: string[] = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));

/** Format 16 bytes as a canonical 8-4-4-4-12 UUID string. */
function bytesToUuid(b: Uint8Array): string {
  return (
    HEX[b[0]] + HEX[b[1]] + HEX[b[2]] + HEX[b[3]] + "-" +
    HEX[b[4]] + HEX[b[5]] + "-" +
    HEX[b[6]] + HEX[b[7]] + "-" +
    HEX[b[8]] + HEX[b[9]] + "-" +
    HEX[b[10]] + HEX[b[11]] + HEX[b[12]] + HEX[b[13]] + HEX[b[14]] + HEX[b[15]]
  );
}

/**
 * RFC 4122 version 4 UUID. Uses the native `crypto.randomUUID()` when present,
 * otherwise builds one from random bytes with the correct version (4) and
 * variant (10xx) bits.
 */
export function uuidV4(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const b = randomBytes(16);
  b[6] = (b[6] & 0x0f) | 0x40; // version 4
  b[8] = (b[8] & 0x3f) | 0x80; // variant 10xx
  return bytesToUuid(b);
}

/**
 * UUID version 7 — a 48-bit big-endian Unix-millisecond timestamp followed by
 * random data, with the version nibble (7) and RFC 4122 variant bits set.
 * `now` is injectable so the output is testable.
 */
export function uuidV7(now: number = Date.now()): string {
  const b = randomBytes(16);
  const ms = Math.floor(now);

  // 48-bit big-endian timestamp in the first 6 bytes.
  b[0] = (ms / 2 ** 40) & 0xff;
  b[1] = (ms / 2 ** 32) & 0xff;
  b[2] = (ms / 2 ** 24) & 0xff;
  b[3] = (ms / 2 ** 16) & 0xff;
  b[4] = (ms / 2 ** 8) & 0xff;
  b[5] = ms & 0xff;

  b[6] = (b[6] & 0x0f) | 0x70; // version 7
  b[8] = (b[8] & 0x3f) | 0x80; // variant 10xx
  return bytesToUuid(b);
}

/** Default NanoID alphabet — URL-safe (A–Z, a–z, 0–9, `_`, `-`), 64 chars. */
export const NANOID_ALPHABET =
  "useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict";

/**
 * Generate a NanoID using rejection sampling so there is no modulo bias.
 * Mirrors the reference NanoID algorithm.
 */
export function nanoid(size = 21, alphabet: string = NANOID_ALPHABET): string {
  if (size <= 0) return "";
  if (alphabet.length === 0 || alphabet.length > 256) {
    throw new Error("NanoID alphabet must contain between 1 and 256 characters.");
  }

  // Smallest bitmask >= alphabet.length - 1.
  const mask = (2 << Math.floor(Math.log2(alphabet.length - 1 || 1))) - 1;
  // Step size with a safety margin so we usually finish in one batch.
  const step = Math.ceil((1.6 * mask * size) / alphabet.length) || 1;

  let id = "";
  while (true) {
    const bytes = randomBytes(step);
    for (let i = 0; i < step; i++) {
      const index = bytes[i] & mask;
      if (index < alphabet.length) {
        id += alphabet[index];
        if (id.length === size) return id;
      }
    }
  }
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-([1-8])[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Validate a UUID string and report its version (the 13th nibble). */
export function validateUuid(s: string): { valid: boolean; version: number | null } {
  const m = UUID_RE.exec(s.trim());
  if (!m) return { valid: false, version: null };
  return { valid: true, version: Number(m[1]) };
}
