"use client";

import * as React from "react";
import { Trash2, Loader2 } from "lucide-react";
import { hashAll, HASH_ALGORITHMS, type HashResults } from "./logic";
import { Button } from "@/src/components/ui/button";
import { Textarea } from "@/src/components/ui/textarea";
import { Switch } from "@/src/components/ui/switch";
import { CopyButton } from "@/src/components/tool/copy-button";
import { ToolPanel, StatusNote, Stats } from "@/src/components/tool/parts";

export default function HashTool() {
  const [input, setInput] = React.useState("");
  const [uppercase, setUppercase] = React.useState(false);
  const [results, setResults] = React.useState<HashResults | null>(null);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  // Debounced live hashing: recompute shortly after the input settles.
  React.useEffect(() => {
    let cancelled = false;
    if (!input) {
      setResults(null);
      setError("");
      setBusy(false);
      return;
    }
    setBusy(true);
    const id = setTimeout(async () => {
      try {
        const out = await hashAll(input);
        if (!cancelled) {
          setResults(out);
          setError("");
        }
      } catch (e) {
        if (!cancelled) {
          setError((e as Error).message);
          setResults(null);
        }
      } finally {
        if (!cancelled) setBusy(false);
      }
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [input]);

  const cased = (hex: string) => (uppercase ? hex.toUpperCase() : hex);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">
          SHA digests computed locally via the Web Crypto API.
        </span>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
          <Switch checked={uppercase} onCheckedChange={setUppercase} />
          Uppercase
        </label>
      </div>

      <ToolPanel
        title="Input text"
        actions={
          <>
            {busy && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
            <Button
              variant="ghost"
              size="icon-sm"
              title="Clear"
              onClick={() => setInput("")}
              disabled={!input}
            >
              <Trash2 />
            </Button>
          </>
        }
        bodyClassName="p-0"
      >
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type or paste text to hash…"
          className="min-h-[160px] rounded-none border-0 font-mono focus-visible:ring-0"
        />
      </ToolPanel>

      {error && <StatusNote status="error">{error}</StatusNote>}

      <ToolPanel title="Digests" bodyClassName="divide-y divide-border">
        {HASH_ALGORITHMS.map((algo) => {
          const value = results ? cased(results[algo]) : "";
          return (
            <div
              key={algo}
              className="flex items-start gap-3 px-3 py-3 sm:items-center"
            >
              <div className="flex w-24 shrink-0 flex-col gap-0.5">
                <span className="font-mono text-sm font-medium text-accent">{algo}</span>
                {algo === "SHA-1" && (
                  <span className="text-[0.65rem] uppercase tracking-wide text-muted-foreground">
                    legacy
                  </span>
                )}
              </div>
              <code className="min-w-0 flex-1 break-all font-mono text-xs text-foreground sm:text-sm">
                {value || (
                  <span className="text-muted-foreground/60">
                    Result appears here…
                  </span>
                )}
              </code>
              <CopyButton value={value} className="shrink-0" />
            </div>
          );
        })}
      </ToolPanel>

      <Stats items={[{ label: "input chars", value: input.length.toLocaleString() }]} />
    </div>
  );
}
