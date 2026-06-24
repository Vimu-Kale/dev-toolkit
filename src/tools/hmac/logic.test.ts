// @vitest-environment node
import { describe, it, expect } from "vitest";
import { computeHmac, HMAC_ALGORITHMS } from "./logic";

describe("computeHmac", () => {
  it("matches RFC 4231 HMAC-SHA256 test vector 2", async () => {
    const { hex } = await computeHmac("SHA-256", "Jefe", "what do ya want for nothing?");
    expect(hex).toBe(
      "5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843",
    );
  });

  it("also returns the same MAC as base64", async () => {
    const { base64 } = await computeHmac("SHA-256", "Jefe", "what do ya want for nothing?");
    // base64 of the RFC 4231 case-2 SHA-256 MAC.
    expect(base64).toBe("W9zBRr9gdU5qBCQmCJV1x1oAPwidJzmDnexYuWTsOEM=");
  });

  it("produces digests of the expected hex length per algorithm", async () => {
    const lengths: Record<(typeof HMAC_ALGORITHMS)[number], number> = {
      "SHA-256": 64,
      "SHA-384": 96,
      "SHA-512": 128,
    };
    for (const algo of HMAC_ALGORITHMS) {
      const { hex } = await computeHmac(algo, "key", "message");
      expect(hex).toHaveLength(lengths[algo]);
      expect(hex).toMatch(/^[0-9a-f]+$/);
    }
  });

  it("changes the MAC when the key changes", async () => {
    const a = await computeHmac("SHA-256", "key-a", "msg");
    const b = await computeHmac("SHA-256", "key-b", "msg");
    expect(a.hex).not.toBe(b.hex);
  });
});
