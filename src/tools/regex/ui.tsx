"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import { runRegex, COMMON_PATTERNS } from "./logic";
import { Input } from "@/src/components/ui/input";
import { Button } from "@/src/components/ui/button";
import { Textarea } from "@/src/components/ui/textarea";
import { Select } from "@/src/components/ui/select";
import { ToolPanel, StatusNote, SplitLayout, Stats, Field } from "@/src/components/tool/parts";
import { cn } from "@/src/lib/utils";

const FLAGS: { flag: string; title: string }[] = [
  { flag: "g", title: "global — find all matches" },
  { flag: "i", title: "ignore case" },
  { flag: "m", title: "multiline — ^ and $ match line breaks" },
  { flag: "s", title: "dotall — . matches newlines" },
  { flag: "u", title: "unicode" },
  { flag: "y", title: "sticky" },
];

const SAMPLE_TEXT = `Contact us at hello@wellpro.ai or support@example.com.
Visit https://devkit.dev — built 2026-06-24.
IDs: 550e8400-e29b-41d4-a716-446655440000`;

type Segment = { text: string; match: boolean };

/**
 * Rebuild the test text as a list of plain / matched segments from the match
 * indices. Handles zero-length matches (advance by one) and overlapping or
 * out-of-order indices defensively so the output never drops characters.
 */
function buildSegments(
  text: string,
  matches: { match: string; index: number }[],
): Segment[] {
  if (matches.length === 0) return text ? [{ text, match: false }] : [];
  const segments: Segment[] = [];
  let cursor = 0;
  for (const m of matches) {
    const start = Math.max(m.index, cursor);
    if (start > cursor) segments.push({ text: text.slice(cursor, start), match: false });
    const end = m.index + m.match.length;
    if (end > start) {
      segments.push({ text: text.slice(start, end), match: true });
      cursor = end;
    }
    // Zero-length match: nothing to highlight, leave cursor as-is.
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), match: false });
  return segments;
}

export default function RegexTool() {
  const [pattern, setPattern] = React.useState("\\b\\w+@\\w+\\.\\w+\\b");
  const [flags, setFlags] = React.useState("g");
  const [text, setText] = React.useState(SAMPLE_TEXT);

  const result = React.useMemo(() => runRegex(pattern, flags, text), [pattern, flags, text]);

  const segments = React.useMemo(
    () => (result.error ? [] : buildSegments(text, result.matches)),
    [result, text],
  );

  const toggleFlag = (flag: string) =>
    setFlags((prev) => (prev.includes(flag) ? prev.replace(flag, "") : prev + flag));

  const applyPreset = (label: string) => {
    const preset = COMMON_PATTERNS.find((p) => p.label === label);
    if (preset) {
      setPattern(preset.pattern);
      setFlags(preset.flags);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
        <Field label="Pattern">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-lg text-muted-foreground">/</span>
            <Input
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="enter a regular expression…"
              spellCheck={false}
              aria-invalid={!!result.error}
              className={cn(
                "font-mono",
                result.error && "border-destructive focus-visible:ring-destructive",
              )}
            />
            <span className="font-mono text-lg text-muted-foreground">/</span>
            <span className="min-w-6 font-mono text-sm text-accent">{flags}</span>
          </div>
        </Field>

        <Field label="Presets">
          <Select
            value=""
            onChange={(e) => applyPreset(e.target.value)}
            aria-label="Common patterns"
            className="sm:w-44"
          >
            <option value="" disabled>
              Choose a preset…
            </option>
            {COMMON_PATTERNS.map((p) => (
              <option key={p.label} value={p.label}>
                {p.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Flags
        </span>
        {FLAGS.map(({ flag, title }) => {
          const active = flags.includes(flag);
          return (
            <Button
              key={flag}
              type="button"
              size="icon-sm"
              variant={active ? "accent" : "outline"}
              title={title}
              onClick={() => toggleFlag(flag)}
              className="font-mono"
            >
              {flag}
            </Button>
          );
        })}
      </div>

      <SplitLayout>
        <ToolPanel
          title="Test string"
          actions={
            <Button
              variant="ghost"
              size="icon-sm"
              title="Clear"
              onClick={() => setText("")}
              disabled={!text}
            >
              <Trash2 />
            </Button>
          }
          bodyClassName="p-0"
        >
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type or paste text to test against…"
            className="min-h-[320px] rounded-none border-0 font-mono focus-visible:ring-0"
          />
        </ToolPanel>

        <ToolPanel title="Highlighted" bodyClassName="p-0">
          <div className="min-h-[320px] overflow-auto whitespace-pre-wrap break-words bg-muted/20 px-3.5 py-3 font-mono text-sm">
            {result.error ? (
              <span className="text-muted-foreground">Fix the pattern to see matches…</span>
            ) : segments.length === 0 ? (
              <span className="text-muted-foreground/70">Matches are highlighted here…</span>
            ) : (
              segments.map((seg, i) =>
                seg.match ? (
                  <mark
                    key={i}
                    className="rounded-sm bg-accent/30 text-foreground ring-1 ring-inset ring-accent/40"
                  >
                    {seg.text}
                  </mark>
                ) : (
                  <React.Fragment key={i}>{seg.text}</React.Fragment>
                ),
              )
            )}
          </div>
        </ToolPanel>
      </SplitLayout>

      {result.error && <StatusNote status="error">Invalid regular expression: {result.error}</StatusNote>}

      {!result.error && (
        <Stats
          items={[
            { label: result.matches.length === 1 ? "match" : "matches", value: result.matches.length.toLocaleString() },
            { label: "flags", value: flags || "—" },
          ]}
        />
      )}

      {!result.error && result.matches.length > 0 && (
        <ToolPanel title="Matches" bodyClassName="divide-y divide-border">
          {result.matches.map((m, i) => {
            const named = Object.entries(m.namedGroups);
            return (
              <div key={i} className="space-y-2 px-3.5 py-3 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
                    #{i + 1}
                  </span>
                  <span className="text-xs text-muted-foreground">at index</span>
                  <span className="font-mono text-xs text-[#9F70D7]">{m.index}</span>
                  <code className="rounded-md bg-accent/15 px-1.5 py-0.5 font-mono text-accent">
                    {m.match || "∅"}
                  </code>
                </div>

                {m.groups.length > 0 && (
                  <div className="flex flex-col gap-1 pl-1">
                    {m.groups.map((g, gi) => (
                      <div key={gi} className="flex items-baseline gap-2">
                        <span className="font-mono text-xs text-muted-foreground">${gi + 1}</span>
                        <code className="font-mono text-xs text-foreground">{g || "—"}</code>
                      </div>
                    ))}
                  </div>
                )}

                {named.length > 0 && (
                  <div className="flex flex-col gap-1 pl-1">
                    {named.map(([name, value]) => (
                      <div key={name} className="flex items-baseline gap-2">
                        <span className="font-mono text-xs text-[#9F70D7]">{name}</span>
                        <code className="font-mono text-xs text-foreground">{value || "—"}</code>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </ToolPanel>
      )}
    </div>
  );
}
