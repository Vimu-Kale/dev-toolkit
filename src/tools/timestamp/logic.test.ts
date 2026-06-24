import { describe, it, expect } from "vitest";
import { detectAndParse, fromUnixSeconds, fromUnixMs, formatAll, relativeFromNow } from "./logic";

describe("timestamp", () => {
  it("parses '0' as the Unix epoch", () => {
    const d = detectAndParse("0");
    expect(d.getTime()).toBe(0);
  });

  it("formats the epoch to the canonical ISO string", () => {
    expect(formatAll(new Date(0)).iso).toBe("1970-01-01T00:00:00.000Z");
  });

  it("treats a 10-digit number as Unix seconds (2018)", () => {
    const d = detectAndParse("1516239022");
    expect(d.getUTCFullYear()).toBe(2018);
    // 2018-01-18T01:30:22.000Z
    expect(d.toISOString()).toBe("2018-01-18T01:30:22.000Z");
  });

  it("distinguishes milliseconds (13 digits) from seconds (10 digits)", () => {
    const seconds = detectAndParse("1516239022");
    const millis = detectAndParse("1516239022000");
    expect(seconds.getTime()).toBe(millis.getTime());
    expect(millis.getTime()).toBe(1516239022000);
  });

  it("fromUnixSeconds and fromUnixMs agree", () => {
    expect(fromUnixSeconds(1516239022).getTime()).toBe(fromUnixMs(1516239022000).getTime());
  });

  it("parses an ISO 8601 string", () => {
    const d = detectAndParse("2018-01-18T01:30:22.000Z");
    expect(d.getTime()).toBe(1516239022000);
  });

  it("computes unix seconds/ms in formatAll", () => {
    const all = formatAll(new Date(1516239022000));
    expect(all.unixSeconds).toBe("1516239022");
    expect(all.unixMs).toBe("1516239022000");
    expect(all.utc).toBe("Thu, 18 Jan 2018 01:30:22 GMT");
  });

  it("produces sensible relative phrases", () => {
    const now = new Date(1_000_000_000_000);
    expect(relativeFromNow(new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000), now)).toBe("in 3 days");
    expect(relativeFromNow(new Date(now.getTime() - 5 * 60 * 1000), now)).toBe("5 minutes ago");
  });

  it("throws on unrecognized input", () => {
    expect(() => detectAndParse("not a date")).toThrow(/Unrecognized date or timestamp\./);
    expect(() => detectAndParse("")).toThrow(/Unrecognized date or timestamp\./);
  });
});
