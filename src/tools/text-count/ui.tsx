"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import { countText } from "./logic";
import { Button } from "@/src/components/ui/button";
import { Textarea } from "@/src/components/ui/textarea";
import { ToolPanel } from "@/src/components/tool/parts";
import { cn } from "@/src/lib/utils";

export default function TextCountTool() {
  const [input, setInput] = React.useState("");

  const counts = React.useMemo(() => countText(input), [input]);

  // Words is the headline metric; the rest are secondary tiles.
  const stats: { key: keyof typeof counts; label: string; primary?: boolean }[] = [
    { key: "words", label: "Words", primary: true },
    { key: "characters", label: "Characters" },
    { key: "charactersNoSpaces", label: "Characters (no spaces)" },
    { key: "lines", label: "Lines" },
    { key: "sentences", label: "Sentences" },
    { key: "paragraphs", label: "Paragraphs" },
    { key: "bytes", label: "Bytes (UTF-8)" },
  ];

  return (
    <div className="space-y-4">
      <ToolPanel
        title="Text input"
        actions={
          <Button
            variant="ghost"
            size="icon-sm"
            title="Clear"
            onClick={() => setInput("")}
            disabled={!input}
          >
            <Trash2 />
          </Button>
        }
        bodyClassName="p-0"
      >
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Start typing or paste your text…"
          className="min-h-[220px] rounded-none border-0 focus-visible:ring-0"
        />
      </ToolPanel>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.key}
            className={cn(
              "rounded-lg border border-border bg-brand-gradient-soft px-4 py-3.5",
              s.primary && "col-span-2 ring-1 ring-accent/30 sm:col-span-1",
            )}
          >
            <div
              className={cn(
                "font-mono font-semibold tabular-nums leading-none tracking-tight",
                s.primary ? "text-3xl text-accent" : "text-2xl text-foreground",
              )}
            >
              {counts[s.key].toLocaleString()}
            </div>
            <div className="mt-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {s.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
