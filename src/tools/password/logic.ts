/**
 * Cryptographically strong password + passphrase generation. All randomness
 * comes from `crypto.getRandomValues`; selection uses rejection sampling so
 * there is no modulo bias. Pure helpers (entropy/labels) are unit-tested; the
 * generators are seeded only by the Web Crypto RNG and never persist anything.
 */

export const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
export const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const NUMBERS = "0123456789";
export const SYMBOLS = "!@#$%^&*()-_=+[]{};:,.<>?";

/** Visually ambiguous characters dropped when "avoid ambiguous" is on. */
const AMBIGUOUS = new Set("O0oIl1|`'\"".split(""));

export interface PasswordOptions {
  length: number;
  lowercase: boolean;
  uppercase: boolean;
  numbers: boolean;
  symbols: boolean;
  avoidAmbiguous: boolean;
}

export const DEFAULT_PASSWORD_OPTIONS: PasswordOptions = {
  length: 20,
  lowercase: true,
  uppercase: true,
  numbers: true,
  symbols: true,
  avoidAmbiguous: false,
};

/** Pick a uniformly random integer in [0, max) without modulo bias. */
function randomInt(max: number): number {
  if (max <= 0) throw new Error("max must be positive");
  // Largest multiple of `max` that fits in a uint32, used as a reject ceiling.
  const limit = Math.floor(0x1_0000_0000 / max) * max;
  const buf = new Uint32Array(1);
  let value: number;
  do {
    crypto.getRandomValues(buf);
    value = buf[0];
  } while (value >= limit);
  return value % max;
}

/** Pick a uniformly random element of an array. */
function pick<T>(items: readonly T[]): T {
  return items[randomInt(items.length)];
}

/** Fisher–Yates shuffle using the unbiased RNG. */
function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/** The enabled character sets for the given options (ambiguous chars removed). */
export function characterSets(opts: PasswordOptions): string[] {
  const filter = (chars: string) =>
    opts.avoidAmbiguous
      ? [...chars].filter((c) => !AMBIGUOUS.has(c)).join("")
      : chars;
  const sets: string[] = [];
  if (opts.lowercase) sets.push(filter(LOWERCASE));
  if (opts.uppercase) sets.push(filter(UPPERCASE));
  if (opts.numbers) sets.push(filter(NUMBERS));
  if (opts.symbols) sets.push(filter(SYMBOLS));
  return sets.filter((s) => s.length > 0);
}

/** The combined pool string for the given options. */
export function characterPool(opts: PasswordOptions): string {
  return characterSets(opts).join("");
}

/**
 * Generate a password honouring `length` and the enabled character classes.
 * Guarantees at least one character from each enabled set (when length allows),
 * then fills the rest from the combined pool and shuffles.
 */
export function generatePassword(opts: PasswordOptions): string {
  const sets = characterSets(opts);
  if (sets.length === 0) {
    throw new Error("Enable at least one character set.");
  }
  const pool = sets.join("");
  const length = Math.max(1, Math.floor(opts.length));

  const chars: string[] = [];
  // Seed one char per enabled set so every selected class is represented.
  for (const set of sets) {
    if (chars.length >= length) break;
    chars.push(pick([...set]));
  }
  const poolChars = [...pool];
  while (chars.length < length) {
    chars.push(pick(poolChars));
  }
  return shuffle(chars).join("");
}

/**
 * A small, curated wordlist of short common words for memorable passphrases.
 * ~110 entries — enough for meaningful entropy without bundling a huge file.
 */
export const WORDLIST: readonly string[] = [
  "apple", "anchor", "amber", "arrow", "autumn", "ocean", "orbit", "olive",
  "amber", "bridge", "breeze", "bright", "brave", "brick", "cabin", "candle",
  "canyon", "cedar", "cherry", "clever", "cloud", "clover", "coral", "cosmic",
  "crisp", "crystal", "dawn", "delta", "desert", "dolphin", "dragon", "dream",
  "eagle", "ember", "emerald", "falcon", "feather", "fern", "flame", "forest",
  "frost", "garden", "ginger", "glacier", "golden", "granite", "harbor", "hazel",
  "honey", "ivory", "jade", "jasper", "jungle", "kettle", "lagoon", "lantern",
  "lemon", "lily", "lunar", "maple", "marble", "meadow", "mellow", "meteor",
  "mango", "nectar", "nimble", "noble", "north", "nova", "oak", "onyx",
  "opal", "orange", "otter", "pebble", "pepper", "pine", "planet", "plum",
  "polar", "prism", "quartz", "quiet", "raven", "river", "robin", "ruby",
  "sable", "saffron", "sage", "salmon", "sapphire", "shadow", "silver", "sky",
  "slate", "spark", "spruce", "stone", "storm", "summer", "sunset", "thistle",
  "thunder", "tiger", "topaz", "tulip", "umber", "valley", "velvet", "violet",
  "willow", "winter", "wolf", "zephyr",
];

/**
 * Generate a passphrase of `words` words joined by `separator`, each chosen
 * uniformly at random from the built-in wordlist.
 */
export function generatePassphrase(words: number, separator: string): string {
  const count = Math.max(1, Math.floor(words));
  const out: string[] = [];
  for (let i = 0; i < count; i++) out.push(pick(WORDLIST));
  return out.join(separator);
}

/**
 * Shannon entropy in bits for a generated secret: length × log2(poolSize).
 * Accepts either generation options (pool derived from enabled sets) or a
 * concrete password string (pool inferred from the classes it contains).
 */
export function estimateEntropyBits(input: PasswordOptions | string): number {
  let length: number;
  let poolSize: number;

  if (typeof input === "string") {
    length = input.length;
    let pool = 0;
    if (/[a-z]/.test(input)) pool += LOWERCASE.length;
    if (/[A-Z]/.test(input)) pool += UPPERCASE.length;
    if (/[0-9]/.test(input)) pool += NUMBERS.length;
    if (/[^a-zA-Z0-9]/.test(input)) pool += SYMBOLS.length;
    poolSize = pool;
  } else {
    length = Math.max(0, Math.floor(input.length));
    poolSize = characterPool(input).length;
  }

  if (length === 0 || poolSize <= 1) return 0;
  return length * Math.log2(poolSize);
}

/** Entropy in bits for a passphrase drawn from the built-in wordlist. */
export function estimatePassphraseEntropyBits(words: number): number {
  const count = Math.max(0, Math.floor(words));
  if (count === 0) return 0;
  return count * Math.log2(WORDLIST.length);
}

export type StrengthLabel = "Weak" | "Fair" | "Strong" | "Excellent";

/** Map entropy bits to a coarse human strength label. */
export function strengthLabel(bits: number): StrengthLabel {
  if (bits < 50) return "Weak";
  if (bits < 75) return "Fair";
  if (bits < 100) return "Strong";
  return "Excellent";
}
