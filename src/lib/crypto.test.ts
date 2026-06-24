// @vitest-environment node
import { describe, it, expect } from "vitest";
import { digestText, hmac, aesGcmEncrypt, aesGcmDecrypt } from "./crypto";

describe("crypto", () => {
  it("computes the canonical SHA-256 of 'abc'", async () => {
    expect(await digestText("SHA-256", "abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });

  it("matches RFC 4231 HMAC-SHA256 test vector 2", async () => {
    const { hex } = await hmac("SHA-256", "Jefe", "what do ya want for nothing?");
    expect(hex).toBe("5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843");
  });

  it("AES-GCM round-trips text with a password", async () => {
    const secret = "Production DB password: hunter2 🔐";
    const blob = await aesGcmEncrypt("correct horse", secret);
    expect(blob).not.toContain(secret);
    expect(await aesGcmDecrypt("correct horse", blob)).toBe(secret);
  });

  it("produces different ciphertext each time (random IV/salt)", async () => {
    const a = await aesGcmEncrypt("pw", "same input");
    const b = await aesGcmEncrypt("pw", "same input");
    expect(a).not.toBe(b);
  });

  it("fails to decrypt with the wrong password", async () => {
    const blob = await aesGcmEncrypt("right", "data");
    await expect(aesGcmDecrypt("wrong", blob)).rejects.toThrow(/Decryption failed/);
  });
});
