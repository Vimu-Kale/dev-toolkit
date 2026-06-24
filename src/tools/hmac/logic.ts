import { hmac } from "@/src/lib/crypto";

/** SHA-2 variants supported by the HMAC tool, in display order. */
export const HMAC_ALGORITHMS = ["SHA-256", "SHA-384", "SHA-512"] as const;

export type HmacAlgorithm = (typeof HMAC_ALGORITHMS)[number];

/**
 * Compute an HMAC of `message` keyed by `key`, returned as hex + base64.
 * Thin wrapper over the shared, Web Crypto-backed `hmac` helper.
 */
export function computeHmac(
  algorithm: HmacAlgorithm,
  key: string,
  message: string,
): Promise<{ hex: string; base64: string }> {
  return hmac(algorithm, key, message);
}
