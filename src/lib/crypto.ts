/**
 * Real cryptography via the Web Crypto API (`crypto.subtle`) — never
 * hand-rolled. Used by the hash, HMAC, JWT and encrypt tools. All operations
 * run in the browser/webview; nothing is transmitted or persisted.
 */
import {
  textToBytes,
  bytesToText,
  bytesToHex,
  bytesToBase64,
  base64ToBytes,
  concatBytes,
  type Bytes,
} from "./bytes";

export type ShaAlgorithm = "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512";

/** Hex digest of text for the given SHA algorithm. */
export async function digestText(algorithm: ShaAlgorithm, text: string): Promise<string> {
  const buf = await crypto.subtle.digest(algorithm, textToBytes(text));
  return bytesToHex(new Uint8Array(buf));
}

export async function digestBytes(algorithm: ShaAlgorithm, bytes: Bytes): Promise<string> {
  const buf = await crypto.subtle.digest(algorithm, bytes);
  return bytesToHex(new Uint8Array(buf));
}

/** HMAC of a message with a key, returned as hex + base64. */
export async function hmac(
  algorithm: Exclude<ShaAlgorithm, "SHA-1"> | "SHA-1",
  key: string,
  message: string,
): Promise<{ hex: string; base64: string }> {
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    textToBytes(key),
    { name: "HMAC", hash: algorithm },
    false,
    ["sign"],
  );
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", cryptoKey, textToBytes(message)));
  return { hex: bytesToHex(sig), base64: bytesToBase64(sig) };
}

const PBKDF2_ITERATIONS = 250_000;
const SALT_BYTES = 16;
const IV_BYTES = 12;

async function deriveAesKey(password: string, salt: Bytes): Promise<CryptoKey> {
  const baseKey = await crypto.subtle.importKey(
    "raw",
    textToBytes(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export const AES_GCM_INFO = {
  cipher: "AES-256-GCM",
  kdf: `PBKDF2-HMAC-SHA-256 (${PBKDF2_ITERATIONS.toLocaleString()} iterations)`,
  layout: "base64( salt[16] · iv[12] · ciphertext+tag )",
};

/**
 * Encrypt plaintext with a password. Output is a single Base64 string that
 * packs the random salt + IV ahead of the AES-GCM ciphertext (which includes
 * the auth tag), so decryption needs only the password and this blob.
 */
export async function aesGcmEncrypt(password: string, plaintext: string): Promise<string> {
  if (!password) throw new Error("A password is required.");
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const key = await deriveAesKey(password, salt);
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, textToBytes(plaintext)),
  );
  return bytesToBase64(concatBytes(salt, iv, ciphertext));
}

export async function aesGcmDecrypt(password: string, blob: string): Promise<string> {
  if (!password) throw new Error("A password is required.");
  let raw: Uint8Array;
  try {
    raw = base64ToBytes(blob);
  } catch {
    throw new Error("Ciphertext is not valid Base64.");
  }
  if (raw.length <= SALT_BYTES + IV_BYTES) {
    throw new Error("Ciphertext is too short or malformed.");
  }
  // subarray views share raw's (ArrayBuffer-backed) buffer; cast to satisfy
  // Web Crypto's BufferSource<ArrayBuffer> requirement under TS 5.7+.
  const salt = raw.subarray(0, SALT_BYTES) as Bytes;
  const iv = raw.subarray(SALT_BYTES, SALT_BYTES + IV_BYTES) as Bytes;
  const data = raw.subarray(SALT_BYTES + IV_BYTES) as Bytes;
  const key = await deriveAesKey(password, salt);
  try {
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
    return bytesToText(new Uint8Array(plain));
  } catch {
    throw new Error("Decryption failed — wrong password or corrupted data.");
  }
}
