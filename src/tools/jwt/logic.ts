/**
 * JWT decode + inspection primitives. Pure and deterministic except for
 * `verifyHs`, which uses the Web Crypto API (`crypto.subtle`) via `hmac`.
 *
 * Nothing here transmits or persists anything — decoding is local string work
 * and HS verification recomputes the HMAC in-process. A JWT is *not* decrypted:
 * the header and payload are simply Base64URL-encoded JSON, readable by anyone.
 */
import { base64ToBytes, bytesToText, toBase64Url } from "@/src/lib/bytes";
import { hmac, type ShaAlgorithm } from "@/src/lib/crypto";

export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  /** The original, undecoded segments exactly as they appeared in the token. */
  raw: { header: string; payload: string; signature: string };
}

/** Recognized registered claim names (RFC 7519, §4.1). */
export const STANDARD_CLAIMS = ["iss", "sub", "aud", "exp", "nbf", "iat", "jti"] as const;
export type StandardClaim = (typeof STANDARD_CLAIMS)[number];

const CLAIM_LABELS: Record<StandardClaim, string> = {
  iss: "Issuer",
  sub: "Subject",
  aud: "Audience",
  exp: "Expiration",
  nbf: "Not before",
  iat: "Issued at",
  jti: "JWT ID",
};

/** Human label for a registered claim, or the raw name if unrecognized. */
export function claimLabel(name: string): string {
  return (CLAIM_LABELS as Record<string, string>)[name] ?? name;
}

function decodeSegment(segment: string, what: "Header" | "Payload"): Record<string, unknown> {
  let json: string;
  try {
    json = bytesToText(base64ToBytes(segment));
  } catch {
    throw new Error(`${what} is not valid Base64URL.`);
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error(`${what} is not valid JSON.`);
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`${what} must be a JSON object.`);
  }
  return parsed as Record<string, unknown>;
}

/**
 * Decode a JWT into its header, payload and signature. Splits on ".", requires
 * exactly three parts, Base64URL-decodes the header and payload and parses each
 * as JSON. Throws a precise Error describing the first problem encountered.
 */
export function decodeJwt(token: string): DecodedJwt {
  const trimmed = token.trim();
  if (!trimmed) throw new Error("Paste a JWT to decode.");

  const parts = trimmed.split(".");
  if (parts.length !== 3) {
    throw new Error("A JWT has three parts separated by dots.");
  }
  const [rawHeader, rawPayload, rawSignature] = parts;
  if (!rawHeader || !rawPayload) {
    throw new Error("A JWT has three parts separated by dots.");
  }

  return {
    header: decodeSegment(rawHeader, "Header"),
    payload: decodeSegment(rawPayload, "Payload"),
    signature: rawSignature,
    raw: { header: rawHeader, payload: rawPayload, signature: rawSignature },
  };
}

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

/** Format a (possibly negative) second delta as "in 3 days" / "5 minutes ago". */
function relativeFromSeconds(deltaSeconds: number): string {
  const abs = Math.abs(deltaSeconds);
  if (abs < 1) return "just now";

  const units: [number, string][] = [
    [YEAR, "year"],
    [MONTH, "month"],
    [DAY, "day"],
    [HOUR, "hour"],
    [MINUTE, "minute"],
    [1, "second"],
  ];

  let value = abs;
  let unit = "second";
  for (const [size, name] of units) {
    if (abs >= size) {
      value = Math.floor(abs / size);
      unit = name;
      break;
    }
  }
  const plural = value === 1 ? unit : `${unit}s`;
  return deltaSeconds >= 0 ? `in ${value} ${plural}` : `${value} ${plural} ago`;
}

/**
 * Turn an epoch-seconds claim (exp / iat / nbf) into display strings: an ISO
 * timestamp, a locale-formatted string, and a relative phrase against now.
 */
export function humanizeClaimTime(epochSeconds: number): {
  iso: string;
  local: string;
  relative: string;
} {
  const date = new Date(epochSeconds * 1000);
  if (Number.isNaN(date.getTime())) {
    return { iso: "—", local: "Invalid date", relative: "" };
  }
  const nowSeconds = Date.now() / 1000;
  return {
    iso: date.toISOString(),
    local: date.toLocaleString(),
    relative: relativeFromSeconds(epochSeconds - nowSeconds),
  };
}

function numericClaim(payload: Record<string, unknown>, name: StandardClaim): number | null {
  const value = payload[name];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/**
 * Whether the token is expired per its `exp` claim. Returns null when there is
 * no usable `exp` (the token never expires / cannot be judged).
 */
export function isExpired(payload: Record<string, unknown>): boolean | null {
  const exp = numericClaim(payload, "exp");
  if (exp === null) return null;
  return exp * 1000 <= Date.now();
}

/** Whether the token's `nbf` (not-before) is in the future. Null if absent. */
export function isNotYetValid(payload: Record<string, unknown>): boolean | null {
  const nbf = numericClaim(payload, "nbf");
  if (nbf === null) return null;
  return nbf * 1000 > Date.now();
}

export interface StandardClaimEntry {
  name: StandardClaim;
  label: string;
  value: unknown;
}

/** The recognized registered claims present in the payload, in canonical order. */
export function getStandardClaims(payload: Record<string, unknown>): StandardClaimEntry[] {
  return STANDARD_CLAIMS.filter((name) => name in payload).map((name) => ({
    name,
    label: CLAIM_LABELS[name],
    value: payload[name],
  }));
}

const HS_ALGS: Record<string, ShaAlgorithm> = {
  HS256: "SHA-256",
  HS384: "SHA-384",
  HS512: "SHA-512",
};

/** Whether an `alg` header value is one of the supported HMAC algorithms. */
export function isHsAlg(alg: unknown): alg is keyof typeof HS_ALGS {
  return typeof alg === "string" && alg in HS_ALGS;
}

/** Family of a JWS `alg` — drives what the UI offers for verification. */
export function algFamily(alg: unknown): "HS" | "RS" | "ES" | "PS" | "none" | "other" {
  if (typeof alg !== "string") return "other";
  if (alg in HS_ALGS) return "HS";
  if (alg === "none") return "none";
  if (/^RS\d/.test(alg)) return "RS";
  if (/^ES\d/.test(alg)) return "ES";
  if (/^PS\d/.test(alg)) return "PS";
  return "other";
}

/** Length-safe, value-independent comparison of two ASCII strings. */
function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Verify an HS256/384/512 signature: recompute the HMAC of
 * `${rawHeader}.${rawPayload}` with the secret and compare (constant-time)
 * against the token's signature in Base64URL form. Throws if the token's `alg`
 * is not an HMAC algorithm — asymmetric verification isn't supported here.
 */
export async function verifyHs(token: string, secret: string): Promise<boolean> {
  const { header, raw } = decodeJwt(token);
  const alg = header.alg;
  if (!isHsAlg(alg)) {
    throw new Error("Signature verification here supports HS256/384/512 only.");
  }
  const { base64 } = await hmac(HS_ALGS[alg], secret, `${raw.header}.${raw.payload}`);
  const expected = toBase64Url(base64);
  // Normalise the provided signature too, in case it carries padding.
  const provided = toBase64Url(raw.signature);
  return constantTimeEqual(expected, provided);
}
