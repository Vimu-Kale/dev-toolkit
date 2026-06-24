// @vitest-environment node
import { describe, it, expect } from "vitest";
import {
  decodeJwt,
  humanizeClaimTime,
  isExpired,
  getStandardClaims,
  verifyHs,
  algFamily,
} from "./logic";
import { hmac } from "@/src/lib/crypto";
import { toBase64Url, bytesToBase64Url, textToBytes } from "@/src/lib/bytes";

// The canonical jwt.io HS256 example token; its secret is "your-256-bit-secret".
const EXAMPLE =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
const EXAMPLE_SECRET = "your-256-bit-secret";

/** Build a signed HS* JWT in the test, so verification is self-consistent. */
async function signHs(
  alg: "HS256" | "HS384" | "HS512",
  payload: Record<string, unknown>,
  secret: string,
): Promise<string> {
  const hash = { HS256: "SHA-256", HS384: "SHA-384", HS512: "SHA-512" }[alg] as
    | "SHA-256"
    | "SHA-384"
    | "SHA-512";
  const header = bytesToBase64Url(textToBytes(JSON.stringify({ alg, typ: "JWT" })));
  const body = bytesToBase64Url(textToBytes(JSON.stringify(payload)));
  const { base64 } = await hmac(hash, secret, `${header}.${body}`);
  return `${header}.${body}.${toBase64Url(base64)}`;
}

describe("decodeJwt", () => {
  it("decodes the header and payload of the standard example", () => {
    const { header, payload, raw } = decodeJwt(EXAMPLE);
    expect(header.alg).toBe("HS256");
    expect(header.typ).toBe("JWT");
    expect(payload.sub).toBe("1234567890");
    expect(payload.name).toBe("John Doe");
    expect(payload.iat).toBe(1516239022);
    expect(raw.signature).toBe("SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c");
  });

  it("tolerates surrounding whitespace", () => {
    expect(decodeJwt(`  ${EXAMPLE}\n`).header.alg).toBe("HS256");
  });

  it("throws on a token without three parts", () => {
    expect(() => decodeJwt("aaa.bbb")).toThrow("A JWT has three parts separated by dots.");
    expect(() => decodeJwt("aaa.bbb.ccc.ddd")).toThrow(
      "A JWT has three parts separated by dots.",
    );
  });

  it("throws a precise error when the payload is not JSON", () => {
    const header = bytesToBase64Url(textToBytes('{"alg":"HS256"}'));
    const garbage = bytesToBase64Url(textToBytes("not json"));
    expect(() => decodeJwt(`${header}.${garbage}.sig`)).toThrow("Payload is not valid JSON.");
  });
});

describe("claim helpers", () => {
  it("humanizes an epoch time into iso + relative", () => {
    const past = humanizeClaimTime(1516239022); // 2018-01-18
    expect(past.iso).toBe("2018-01-18T01:30:22.000Z");
    expect(past.relative).toMatch(/ago$/);

    // Half a day past the 3-day mark so the floor lands cleanly on 3 regardless
    // of the few ms between this Date.now() and the one inside humanizeClaimTime.
    const future = humanizeClaimTime(Math.floor(Date.now() / 1000) + 3.5 * 24 * 60 * 60);
    expect(future.relative).toBe("in 3 days");
  });

  it("reports expiry only when exp is present", () => {
    expect(isExpired({})).toBeNull();
    expect(isExpired({ exp: 100 })).toBe(true); // 1970
    expect(isExpired({ exp: Math.floor(Date.now() / 1000) + 3600 })).toBe(false);
  });

  it("extracts recognized registered claims in order", () => {
    const claims = getStandardClaims({ name: "x", sub: "1", iss: "me", iat: 1 });
    expect(claims.map((c) => c.name)).toEqual(["iss", "sub", "iat"]);
    expect(claims[0].label).toBe("Issuer");
  });

  it("classifies alg families", () => {
    expect(algFamily("HS256")).toBe("HS");
    expect(algFamily("RS256")).toBe("RS");
    expect(algFamily("ES384")).toBe("ES");
    expect(algFamily("none")).toBe("none");
  });
});

describe("verifyHs", () => {
  it("verifies the standard example with the correct secret", async () => {
    expect(await verifyHs(EXAMPLE, EXAMPLE_SECRET)).toBe(true);
  });

  it("rejects the standard example with a wrong secret", async () => {
    expect(await verifyHs(EXAMPLE, "wrong-secret")).toBe(false);
  });

  it("round-trips a freshly signed token (HS256/384/512)", async () => {
    for (const alg of ["HS256", "HS384", "HS512"] as const) {
      const token = await signHs(alg, { sub: "abc", role: "admin" }, "topsecret");
      expect(await verifyHs(token, "topsecret")).toBe(true);
      expect(await verifyHs(token, "nope")).toBe(false);
    }
  });

  it("throws for non-HMAC algorithms", async () => {
    const header = bytesToBase64Url(textToBytes(JSON.stringify({ alg: "RS256", typ: "JWT" })));
    const body = bytesToBase64Url(textToBytes(JSON.stringify({ sub: "x" })));
    await expect(verifyHs(`${header}.${body}.sig`, "secret")).rejects.toThrow(
      "Signature verification here supports HS256/384/512 only.",
    );
  });
});
