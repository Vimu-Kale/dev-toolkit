import {
  Binary,
  Link2,
  Code2,
  Hash,
  Sigma,
  Lock,
  Fingerprint,
  KeyRound,
  ShieldCheck,
  Braces,
  GitCompareArrows,
  CaseSensitive,
  ListOrdered,
  Calculator,
  Globe,
  Clock,
  Boxes,
  Regex,
  Palette,
} from "lucide-react";
import type { ToolDef } from "./types";

/**
 * The DevKit tool registry — the single source of truth. The homepage,
 * navigation, search and the static routes are all generated from this list.
 * Adding a tool = adding one folder under src/tools/<id>/ + one entry here.
 */
export const tools: ToolDef[] = [
  // ── Encoding & Decoding ──────────────────────────────────────────────
  {
    id: "base64",
    name: "Base64 Encode / Decode",
    category: "encoding",
    description: "Encode and decode Base64, including the URL-safe variant.",
    keywords: ["base64", "encode", "decode", "b64", "atob", "btoa", "url-safe"],
    icon: Binary,
    core: true,
    load: () => import("./base64/ui"),
  },
  {
    id: "url-encode",
    name: "URL Encode / Decode",
    category: "encoding",
    description: "Percent-encode and decode URI components or whole URLs.",
    keywords: ["url", "encode", "decode", "percent", "uri", "escape", "component"],
    icon: Link2,
    load: () => import("./url-encode/ui"),
  },
  {
    id: "html-entities",
    name: "HTML Entity Encode / Decode",
    category: "encoding",
    description: "Escape and unescape HTML entities like &amp; and &#x27;.",
    keywords: ["html", "entity", "entities", "escape", "unescape", "amp", "lt", "gt"],
    icon: Code2,
    load: () => import("./html-entities/ui"),
  },
  {
    id: "number-base",
    name: "Number Base Converter",
    category: "encoding",
    description: "Convert between binary, octal, decimal, hex and arbitrary bases.",
    keywords: ["number", "base", "binary", "octal", "decimal", "hex", "radix", "convert"],
    icon: Calculator,
    load: () => import("./number-base/ui"),
  },

  // ── Crypto & Security ────────────────────────────────────────────────
  {
    id: "encrypt",
    name: "Encrypt / Decrypt",
    category: "crypto",
    description: "AES-GCM with a password-derived key (PBKDF2). IV + salt handled for you.",
    keywords: ["encrypt", "decrypt", "aes", "gcm", "pbkdf2", "password", "cipher", "crypto"],
    icon: Lock,
    sensitive: true,
    core: true,
    load: () => import("./encrypt/ui"),
  },
  {
    id: "hash",
    name: "Hash Generator",
    category: "crypto",
    description: "SHA-256/384/512 and SHA-1 (legacy) digests of text.",
    keywords: ["hash", "sha", "sha256", "sha512", "digest", "checksum", "sha1"],
    icon: Hash,
    load: () => import("./hash/ui"),
  },
  {
    id: "hmac",
    name: "HMAC Generator",
    category: "crypto",
    description: "Keyed-hash message authentication codes using SHA-2.",
    keywords: ["hmac", "mac", "sha256", "sign", "signature", "key", "authentication"],
    icon: Fingerprint,
    sensitive: true,
    load: () => import("./hmac/ui"),
  },
  {
    id: "jwt",
    name: "JWT Decoder / Inspector",
    category: "crypto",
    description: "Decode header and payload, read claims, verify HS signatures.",
    keywords: ["jwt", "token", "json web token", "decode", "claims", "exp", "jwt.io"],
    icon: ShieldCheck,
    sensitive: true,
    load: () => import("./jwt/ui"),
  },
  {
    id: "password",
    name: "Password / Secret Generator",
    category: "crypto",
    description: "Strong random passwords and passphrases with an entropy meter.",
    keywords: ["password", "secret", "generate", "random", "passphrase", "entropy", "token"],
    icon: KeyRound,
    sensitive: true,
    load: () => import("./password/ui"),
  },

  // ── Data Formats & Conversion ────────────────────────────────────────
  {
    id: "json-format",
    name: "JSON Viewer / Formatter",
    category: "data",
    description: "Pretty-print, minify, sort keys and validate JSON with precise errors.",
    keywords: ["json", "format", "pretty", "minify", "beautify", "validate", "sort", "tree"],
    icon: Braces,
    core: true,
    load: () => import("./json-format/ui"),
  },
  {
    id: "json-diff",
    name: "JSON Diff",
    category: "data",
    description: "Structural diff of two JSON documents, order-independent.",
    keywords: ["json", "diff", "compare", "difference", "structural", "merge"],
    icon: GitCompareArrows,
    core: true,
    load: () => import("./json-diff/ui"),
  },

  // ── Text & String Utilities ──────────────────────────────────────────
  {
    id: "case-convert",
    name: "Case Converter",
    category: "text",
    description: "camelCase, snake_case, kebab-case, PascalCase, CONSTANT and more.",
    keywords: ["case", "camel", "snake", "kebab", "pascal", "constant", "title", "convert"],
    icon: CaseSensitive,
    load: () => import("./case-convert/ui"),
  },
  {
    id: "text-lines",
    name: "Line Tools",
    category: "text",
    description: "Sort, dedupe, reverse, trim and number lines of text.",
    keywords: ["lines", "sort", "dedupe", "unique", "reverse", "trim", "number"],
    icon: ListOrdered,
    load: () => import("./text-lines/ui"),
  },
  {
    id: "text-count",
    name: "Word & Character Counter",
    category: "text",
    description: "Count characters, words, lines and bytes as you type.",
    keywords: ["count", "word", "character", "char", "line", "byte", "length"],
    icon: Sigma,
    load: () => import("./text-count/ui"),
  },

  // ── Network & Web ────────────────────────────────────────────────────
  {
    id: "url-parse",
    name: "URL Parser",
    category: "network",
    description: "Break a URL into scheme, host, path, query and fragment.",
    keywords: ["url", "parse", "query", "host", "path", "scheme", "querystring", "params"],
    icon: Globe,
    load: () => import("./url-parse/ui"),
  },

  // ── Time & Identifiers ───────────────────────────────────────────────
  {
    id: "timestamp",
    name: "Unix Timestamp Converter",
    category: "time",
    description: "Convert Unix time to human dates across timezones, and back.",
    keywords: ["timestamp", "unix", "epoch", "date", "time", "iso", "utc", "convert"],
    icon: Clock,
    load: () => import("./timestamp/ui"),
  },
  {
    id: "uuid",
    name: "UUID Generator",
    category: "time",
    description: "Generate and validate UUID v4 / v7 and NanoIDs.",
    keywords: ["uuid", "guid", "v4", "v7", "nanoid", "id", "identifier", "random"],
    icon: Boxes,
    load: () => import("./uuid/ui"),
  },

  // ── Generators & Misc ────────────────────────────────────────────────
  {
    id: "regex",
    name: "Regex Tester",
    category: "generators",
    description: "Test patterns with live match highlighting, groups and flags.",
    keywords: ["regex", "regexp", "pattern", "match", "test", "groups", "flags"],
    icon: Regex,
    load: () => import("./regex/ui"),
  },
  {
    id: "color",
    name: "Color Converter",
    category: "generators",
    description: "Convert HEX, RGB, HSL and check contrast ratios.",
    keywords: ["color", "colour", "hex", "rgb", "hsl", "convert", "contrast", "wcag"],
    icon: Palette,
    load: () => import("./color/ui"),
  },
];

export const toolMap: Record<string, ToolDef> = Object.fromEntries(
  tools.map((t) => [t.id, t]),
);

export function getTool(id: string): ToolDef | undefined {
  return toolMap[id];
}

export function toolsByCategory(category: string): ToolDef[] {
  return tools.filter((t) => t.category === category);
}
