/** A single regex match with its position and captured groups. */
export interface RegexMatch {
  match: string;
  index: number;
  groups: string[];
  namedGroups: Record<string, string>;
}

export interface RegexResult {
  matches: RegexMatch[];
  error: string | null;
}

/**
 * Run a regular expression against text, returning every match with its
 * numbered and named capture groups. Construction errors (invalid pattern or
 * flags) are caught and surfaced as a message rather than thrown.
 */
export function runRegex(pattern: string, flags: string, text: string): RegexResult {
  let re: RegExp;
  try {
    re = new RegExp(pattern, flags);
  } catch (e) {
    return { matches: [], error: (e as Error).message };
  }

  const matches: RegexMatch[] = [];
  const collect = (m: RegExpMatchArray) => {
    matches.push({
      match: m[0],
      index: m.index ?? 0,
      // Numbered capture groups (match[1..]); undefined groups become "".
      groups: m.slice(1).map((g) => g ?? ""),
      namedGroups: m.groups ? { ...m.groups } : {},
    });
  };

  if (flags.includes("g")) {
    for (const m of text.matchAll(re)) collect(m);
  } else {
    const m = re.exec(text);
    if (m) collect(m);
  }

  return { matches, error: null };
}

export interface CommonPattern {
  label: string;
  pattern: string;
  flags: string;
}

/** A few ready-made patterns offered as a dropdown of presets. */
export const COMMON_PATTERNS: CommonPattern[] = [
  {
    label: "Email",
    pattern: "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}",
    flags: "g",
  },
  {
    label: "URL",
    pattern: "https?:\\/\\/[^\\s/$.?#].[^\\s]*",
    flags: "gi",
  },
  {
    label: "IPv4",
    pattern: "\\b(?:(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\b",
    flags: "g",
  },
  {
    label: "UUID",
    pattern: "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}",
    flags: "gi",
  },
  {
    label: "Hex color",
    pattern: "#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\\b",
    flags: "g",
  },
  {
    label: "ISO date",
    pattern: "\\d{4}-\\d{2}-\\d{2}(?:[T ]\\d{2}:\\d{2}(?::\\d{2})?)?",
    flags: "g",
  },
];
