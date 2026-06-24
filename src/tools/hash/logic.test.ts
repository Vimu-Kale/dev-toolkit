// @vitest-environment node
import { describe, it, expect } from "vitest";
import { hashAll, HASH_ALGORITHMS } from "./logic";

describe("hashAll", () => {
  it("computes the canonical SHA-256 of 'abc'", async () => {
    const out = await hashAll("abc");
    expect(out["SHA-256"]).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });

  it("computes the canonical SHA-1 of 'abc' (legacy)", async () => {
    const out = await hashAll("abc");
    expect(out["SHA-1"]).toBe("a9993e364706816aba3e25717850c26c9cd0d89d");
  });

  it("returns a digest for every advertised algorithm", async () => {
    const out = await hashAll("abc");
    for (const algo of HASH_ALGORITHMS) {
      expect(out[algo]).toMatch(/^[0-9a-f]+$/);
    }
  });

  it("produces hashes of the expected hex length per algorithm", async () => {
    const out = await hashAll("");
    expect(out["SHA-1"]).toHaveLength(40);
    expect(out["SHA-256"]).toHaveLength(64);
    expect(out["SHA-384"]).toHaveLength(96);
    expect(out["SHA-512"]).toHaveLength(128);
  });

  it("hashes the empty string to the known SHA-256 digest", async () => {
    const out = await hashAll("");
    expect(out["SHA-256"]).toBe(
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    );
  });
});
