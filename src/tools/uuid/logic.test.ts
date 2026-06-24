import { describe, it, expect } from "vitest";
import { uuidV4, uuidV7, nanoid, validateUuid, NANOID_ALPHABET } from "./logic";

const V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

describe("uuid v4", () => {
  it("matches the canonical v4 shape with correct version + variant bits", () => {
    for (let i = 0; i < 50; i++) {
      expect(uuidV4()).toMatch(V4_RE);
    }
  });

  it("generates distinct values", () => {
    expect(uuidV4()).not.toBe(uuidV4());
  });
});

describe("uuid v7", () => {
  it("has version nibble 7 and the RFC 4122 variant bits", () => {
    const id = uuidV7();
    // 13th nibble (index 14) is the version.
    expect(id[14]).toBe("7");
    // 17th nibble (index 19) is the variant — one of 8,9,a,b.
    expect(id[19]).toMatch(/[89ab]/i);
    expect(id).toMatch(/^[0-9a-f-]{36}$/i);
  });

  it("encodes the 48-bit big-endian Unix-ms timestamp", () => {
    const now = 0x0123456789ab; // distinctive 48-bit value
    const id = uuidV7(now);
    const hex = id.replace(/-/g, "").slice(0, 12);
    expect(hex).toBe("0123456789ab");
  });

  it("is monotonic-ish: later timestamps sort after earlier ones", () => {
    const a = uuidV7(1_000_000_000_000);
    const b = uuidV7(2_000_000_000_000);
    expect(a < b).toBe(true);
  });
});

describe("nanoid", () => {
  it("defaults to length 21", () => {
    expect(nanoid()).toHaveLength(21);
  });

  it("honours a custom size", () => {
    expect(nanoid(10)).toHaveLength(10);
    expect(nanoid(40)).toHaveLength(40);
  });

  it("only uses characters from the alphabet", () => {
    const allowed = new Set(NANOID_ALPHABET.split(""));
    const id = nanoid(256);
    for (const ch of id) expect(allowed.has(ch)).toBe(true);
  });

  it("generates distinct values", () => {
    expect(nanoid()).not.toBe(nanoid());
  });
});

describe("validateUuid", () => {
  it("accepts a generated v4 and reports version 4", () => {
    const r = validateUuid(uuidV4());
    expect(r.valid).toBe(true);
    expect(r.version).toBe(4);
  });

  it("accepts a generated v7 and reports version 7", () => {
    const r = validateUuid(uuidV7());
    expect(r.valid).toBe(true);
    expect(r.version).toBe(7);
  });

  it("rejects nonsense", () => {
    expect(validateUuid("nope")).toEqual({ valid: false, version: null });
    expect(validateUuid("")).toEqual({ valid: false, version: null });
  });
});
