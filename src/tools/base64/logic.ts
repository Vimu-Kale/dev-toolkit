import {
  textToBytes,
  bytesToBase64,
  bytesToBase64Url,
  base64ToBytes,
  bytesToText,
} from "@/src/lib/bytes";

export function encodeBase64(text: string, urlSafe = false): string {
  const bytes = textToBytes(text);
  return urlSafe ? bytesToBase64Url(bytes) : bytesToBase64(bytes);
}

export function encodeBytes(bytes: Uint8Array, urlSafe = false): string {
  return urlSafe ? bytesToBase64Url(bytes) : bytesToBase64(bytes);
}

/** Decode Base64 (standard or URL-safe) to text. Throws on invalid input. */
export function decodeBase64(input: string): string {
  return bytesToText(base64ToBytes(input));
}
