/**
 * Arbitrary-precision number base conversion (radix 2–36) built on BigInt, so
 * arbitrarily large integers convert losslessly. Digits 0–9 then a–z map to
 * values 0–35; an optional leading `-` is supported.
 *
 * Pure and deterministic. Parsing throws a precise error naming the offending
 * character or base.
 */

const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";

function assertValidBase(base: number): void {
  if (!Number.isInteger(base) || base < 2 || base > 36) {
    throw new Error(`Base must be an integer between 2 and 36 (got ${base}).`);
  }
}

/** Numeric value (0–35) of a single base digit, or -1 if not a digit at all. */
function digitValue(ch: string): number {
  const code = ch.charCodeAt(0);
  if (code >= 48 && code <= 57) return code - 48; // 0-9
  if (code >= 97 && code <= 122) return code - 97 + 10; // a-z
  if (code >= 65 && code <= 90) return code - 65 + 10; // A-Z
  return -1;
}

/**
 * Parse `value` written in `base` into a BigInt. Validates every digit against
 * the base and throws a precise error naming the first illegal character.
 */
export function parseInBase(value: string, base: number): bigint {
  assertValidBase(base);

  const trimmed = value.trim();
  if (trimmed === "") throw new Error("Enter a value to convert.");

  let body = trimmed;
  let negative = false;
  if (body[0] === "-") {
    negative = true;
    body = body.slice(1);
  } else if (body[0] === "+") {
    body = body.slice(1);
  }

  if (body === "") throw new Error("Enter a value to convert.");

  const bigBase = BigInt(base);
  let result = 0n;
  for (const ch of body) {
    const v = digitValue(ch);
    if (v === -1 || v >= base) {
      throw new Error(`Invalid digit "${ch}" for base ${base}.`);
    }
    result = result * bigBase + BigInt(v);
  }

  return negative ? -result : result;
}

/** Render a BigInt in the given base (lowercase digits), with a leading `-` if negative. */
export function toBase(value: bigint, base: number): string {
  assertValidBase(base);

  if (value === 0n) return "0";

  const negative = value < 0n;
  let n = negative ? -value : value;
  const bigBase = BigInt(base);
  let out = "";
  while (n > 0n) {
    const rem = Number(n % bigBase);
    out = DIGITS[rem] + out;
    n = n / bigBase;
  }
  return negative ? "-" + out : out;
}

export interface BaseSet {
  binary: string;
  octal: string;
  decimal: string;
  hex: string;
}

/** Parse `value` from `fromBase` and render it in binary, octal, decimal and (lowercase) hex. */
export function convertAll(value: string, fromBase: number): BaseSet {
  const n = parseInBase(value, fromBase);
  return {
    binary: toBase(n, 2),
    octal: toBase(n, 8),
    decimal: toBase(n, 10),
    hex: toBase(n, 16),
  };
}
