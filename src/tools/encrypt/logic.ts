// The encrypt tool is a thin UI over the vetted Web Crypto helpers — never
// re-implement crypto in the tool layer.
export { aesGcmEncrypt, aesGcmDecrypt, AES_GCM_INFO } from "@/src/lib/crypto";
