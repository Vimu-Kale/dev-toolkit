import { digestText, type ShaAlgorithm } from "@/src/lib/crypto";

/** The SHA algorithms surfaced by the hash tool, in display order. */
export const HASH_ALGORITHMS = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;

export type HashAlgorithm = (typeof HASH_ALGORITHMS)[number];

export type HashResults = Record<HashAlgorithm, string>;

/** Compute the hex digest of `text` for every supported SHA algorithm. */
export async function hashAll(text: string): Promise<HashResults> {
  const entries = await Promise.all(
    HASH_ALGORITHMS.map(
      async (algo): Promise<[HashAlgorithm, string]> => [
        algo,
        await digestText(algo as ShaAlgorithm, text),
      ],
    ),
  );
  return Object.fromEntries(entries) as HashResults;
}
