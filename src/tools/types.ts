import type { LucideIcon } from "lucide-react";
import type { ComponentType } from "react";

/** Tool categories — map 1:1 to the homepage sections. */
export type ToolCategory =
  | "encoding"
  | "crypto"
  | "data"
  | "text"
  | "network"
  | "time"
  | "generators";

export interface ToolDef {
  /** Stable slug — becomes the static route /tools/<id> and the registry key. */
  id: string;
  /** Display name, e.g. "Base64 Encode / Decode". */
  name: string;
  category: ToolCategory;
  /** One-line description shown on the homepage card. */
  description: string;
  /** Search terms for the command palette + homepage filter. */
  keywords: string[];
  icon: LucideIcon;
  /**
   * Marks a tool as handling production-grade secrets (keys, tokens, crypto I/O).
   * Drives extra "stays-local" affordances, clear-on-exit, and a hard exclusion
   * from any opt-in persistence.
   */
  sensitive?: boolean;
  /** ★ core tool — surfaced first. */
  core?: boolean;
  /** Browser-only component, loaded dynamically (ssr:false at the route). */
  load: () => Promise<{ default: ComponentType }>;
}

export interface CategoryMeta {
  id: ToolCategory;
  label: string;
  blurb: string;
}

export const CATEGORY_ORDER: ToolCategory[] = [
  "encoding",
  "crypto",
  "data",
  "text",
  "network",
  "time",
  "generators",
];

export const CATEGORIES: Record<ToolCategory, CategoryMeta> = {
  encoding: {
    id: "encoding",
    label: "Encoding & Decoding",
    blurb: "Base64, URL, HTML entities, hex and number bases.",
  },
  crypto: {
    id: "crypto",
    label: "Crypto & Security",
    blurb: "Encrypt, hash, HMAC, JWT and secrets — Web Crypto, never hand-rolled.",
  },
  data: {
    id: "data",
    label: "Data Formats & Conversion",
    blurb: "Format, validate, query and diff structured data.",
  },
  text: {
    id: "text",
    label: "Text & String Utilities",
    blurb: "Transform, count, sort and compare text.",
  },
  network: {
    id: "network",
    label: "Network & Web",
    blurb: "Parse URLs and inspect requests — never sends anything.",
  },
  time: {
    id: "time",
    label: "Time & Identifiers",
    blurb: "Timestamps, durations and unique IDs.",
  },
  generators: {
    id: "generators",
    label: "Generators & Misc",
    blurb: "Regex, colour and other everyday helpers.",
  },
};
