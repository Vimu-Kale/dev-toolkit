"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import { toCase, CASES } from "./logic";
import { Button } from "@/src/components/ui/button";
import { Textarea } from "@/src/components/ui/textarea";
import { CopyButton } from "@/src/components/tool/copy-button";
import { ToolPanel, Stats } from "@/src/components/tool/parts";

const SAMPLE = "fooBar2Baz hello_world";

export default function CaseConvertTool() {
  const [input, setInput] = React.useState("");

  const results = React.useMemo(
    () => CASES.map((c) => ({ ...c, value: toCase(input, c.id) })),
    [input],
  );

  return (
    <div className="space-y-4">
      <ToolPanel
        title="Text input"
        actions={
          <>
            {!input && (
              <Button variant="ghost" size="sm" onClick={() => setInput(SAMPLE)}>
                Sample
              </Button>
            )}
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
          placeholder="Type or paste text to convert…"
          className="min-h-[140px] rounded-none border-0 font-mono focus-visible:ring-0"
        />
      </ToolPanel>

      <div className="grid gap-3 sm:grid-cols-2">
        {results.map((c) => (
          <div
            key={c.id}
            className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3.5 py-3"
          >
            <div className="min-w-0 flex-1">
              <div className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {c.label}
              </div>
              <div className="truncate font-mono text-sm text-foreground">
                {c.value || <span className="text-muted-foreground/60">—</span>}
              </div>
            </div>
            <CopyButton value={c.value} />
          </div>
        ))}
      </div>

      <Stats
        items={[
          { label: "input chars", value: input.length.toLocaleString() },
          { label: "cases", value: CASES.length },
        ]}
      />
    </div>
  );
}
