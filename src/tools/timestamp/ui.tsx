"use client";

import * as React from "react";
import { Clock, Trash2 } from "lucide-react";
import { detectAndParse, formatAll, type FormattedTimestamp } from "./logic";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { CopyButton } from "@/src/components/tool/copy-button";
import { ToolPanel, StatusNote, Field } from "@/src/components/tool/parts";

const ROWS: { key: keyof FormattedTimestamp; label: string; hint?: string }[] = [
  { key: "unixSeconds", label: "Unix seconds" },
  { key: "unixMs", label: "Unix milliseconds" },
  { key: "iso", label: "ISO 8601" },
  { key: "utc", label: "UTC" },
  { key: "local", label: "Local", hint: "browser timezone" },
  { key: "relative", label: "Relative" },
];

export default function TimestampTool() {
  const [input, setInput] = React.useState("");
  // A ticking clock so "relative" and the live display stay current.
  const [now, setNow] = React.useState(() => new Date());

  React.useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const { result, error } = React.useMemo(() => {
    if (!input.trim()) return { result: null, error: "" };
    try {
      const date = detectAndParse(input);
      return { result: formatAll(date, now), error: "" };
    } catch (e) {
      return { result: null, error: (e as Error).message };
    }
  }, [input, now]);

  const tz = React.useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      return "local";
    }
  }, []);

  return (
    <div className="space-y-4">
      <Field
        label="Timestamp or date"
        htmlFor="ts-input"
        hint="Auto-detects Unix seconds, milliseconds or an ISO date"
      >
        <div className="flex gap-2">
          <Input
            id="ts-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="1516239022, 1516239022000, or 2018-01-18T01:30:22Z"
            className="font-mono"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
          />
          <Button
            variant="outline"
            size="default"
            onClick={() => setInput(String(Math.floor(Date.now() / 1000)))}
            title="Fill the current epoch (seconds)"
          >
            <Clock className="size-4" /> Now
          </Button>
          {input && (
            <Button
              variant="ghost"
              size="icon"
              title="Clear"
              onClick={() => setInput("")}
              aria-label="Clear"
            >
              <Trash2 />
            </Button>
          )}
        </div>
      </Field>

      {error && <StatusNote status="error">{error}</StatusNote>}

      {result && (
        <ToolPanel title="Converted" bodyClassName="divide-y divide-border">
          {ROWS.map(({ key, label, hint }) => (
            <div key={key} className="flex items-center gap-2 px-3 py-2.5">
              <span className="flex w-40 shrink-0 flex-col">
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {label}
                </span>
                {hint && <span className="text-[0.65rem] text-muted-foreground/70">{hint}</span>}
              </span>
              <span className="flex-1 break-all font-mono text-sm tabular-nums">
                {result[key]}
              </span>
              <CopyButton value={result[key]} />
            </div>
          ))}
        </ToolPanel>
      )}

      {!result && !error && (
        <div className="flex items-center gap-2 rounded-lg border border-dashed border-border px-3.5 py-6 text-sm text-muted-foreground">
          <Clock className="size-4 shrink-0 text-accent" />
          Enter a timestamp or date — or hit Now — to convert across formats.
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 px-3.5 py-2.5 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="font-medium text-foreground">Current time</span>
          <span className="font-mono tabular-nums">{now.toISOString()}</span>
        </span>
        <span className="font-mono tabular-nums">
          {Math.floor(now.getTime() / 1000)} · {tz}
        </span>
      </div>
    </div>
  );
}
