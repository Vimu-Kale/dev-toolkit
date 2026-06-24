/**
 * Unix timestamp / date conversion primitives.
 *
 * Detection rules (after trimming):
 *  - all-digit string of 10 chars  → Unix seconds
 *  - all-digit string of 13 chars  → Unix milliseconds
 *  - anything else                 → parsed as an ISO / date string
 *
 * The `format*` helpers are pure; `relative` is computed against a `now`
 * argument so it can be tested deterministically.
 */

export interface FormattedTimestamp {
  unixSeconds: string;
  unixMs: string;
  iso: string;
  utc: string;
  local: string;
  relative: string;
}

/** A Date built from whole Unix seconds. */
export function fromUnixSeconds(s: number): Date {
  return new Date(s * 1000);
}

/** A Date built from Unix milliseconds. */
export function fromUnixMs(ms: number): Date {
  return new Date(ms);
}

const DIGITS = /^[0-9]+$/;

/**
 * Detect the kind of timestamp/date in `input` and parse it to a Date.
 * Throws "Unrecognized date or timestamp." when nothing parses.
 */
export function detectAndParse(input: string): Date {
  const trimmed = input.trim();
  if (!trimmed) throw new Error("Unrecognized date or timestamp.");

  if (DIGITS.test(trimmed)) {
    // Pure number → Unix epoch. 13 digits = ms, 10 digits = seconds.
    // Other lengths fall back to seconds (covers e.g. 0 = epoch).
    const n = Number(trimmed);
    if (!Number.isFinite(n)) throw new Error("Unrecognized date or timestamp.");
    const date = trimmed.length >= 13 ? fromUnixMs(n) : fromUnixSeconds(n);
    if (Number.isNaN(date.getTime())) throw new Error("Unrecognized date or timestamp.");
    return date;
  }

  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) throw new Error("Unrecognized date or timestamp.");
  return date;
}

const RELATIVE_UNITS: { unit: Intl.RelativeTimeFormatUnit; ms: number }[] = [
  { unit: "year", ms: 365 * 24 * 60 * 60 * 1000 },
  { unit: "month", ms: 30 * 24 * 60 * 60 * 1000 },
  { unit: "week", ms: 7 * 24 * 60 * 60 * 1000 },
  { unit: "day", ms: 24 * 60 * 60 * 1000 },
  { unit: "hour", ms: 60 * 60 * 1000 },
  { unit: "minute", ms: 60 * 1000 },
  { unit: "second", ms: 1000 },
];

/** Human relative phrase, e.g. "in 3 days" / "5 minutes ago". */
export function relativeFromNow(date: Date, now: Date = new Date()): string {
  const diff = date.getTime() - now.getTime();
  const abs = Math.abs(diff);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  if (abs < 1000) return "just now";

  for (const { unit, ms } of RELATIVE_UNITS) {
    if (abs >= ms || unit === "second") {
      const value = Math.round(diff / ms);
      return rtf.format(value, unit);
    }
  }
  return "just now";
}

/** Format a Date into every representation the UI shows. */
export function formatAll(date: Date, now: Date = new Date()): FormattedTimestamp {
  const ms = date.getTime();
  return {
    unixSeconds: String(Math.floor(ms / 1000)),
    unixMs: String(ms),
    iso: date.toISOString(),
    utc: date.toUTCString(),
    local: date.toLocaleString(),
    relative: relativeFromNow(date, now),
  };
}
