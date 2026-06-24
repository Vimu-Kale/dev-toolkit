"use client";

import * as React from "react";
import { Plus, Minus, RefreshCw, CheckCircle2 } from "lucide-react";
import { parseJson } from "../json-format/logic";
import { diffJson, summarize, type DiffEntry } from "./logic";
import { Textarea } from "@/src/components/ui/textarea";
import { ToolPanel, StatusNote, SplitLayout } from "@/src/components/tool/parts";
import { cn } from "@/src/lib/utils";

function preview(v: unknown): string {
  const s = JSON.stringify(v);
  if (s === undefined) return "undefined";
  return s.length > 80 ? s.slice(0, 80) + "…" : s;
}

const KIND_STYLE: Record<DiffEntry["kind"], { icon: typeof Plus; cls: string; label: string }> = {
  added: { icon: Plus, cls: "text-success", label: "added" },
  removed: { icon: Minus, cls: "text-destructive", label: "removed" },
  changed: { icon: RefreshCw, cls: "text-[#9F70D7]", label: "changed" },
};

export default function JsonDiffTool() {
  const [left, setLeft] = React.useState("");
  const [right, setRight] = React.useState("");

  const lp = React.useMemo(() => parseJson(left), [left]);
  const rp = React.useMemo(() => parseJson(right), [right]);

  const bothValid = lp.ok && rp.ok;
  const entries = React.useMemo(
    () => (lp.ok && rp.ok ? diffJson(lp.value, rp.value) : []),
    [lp, rp],
  );
  const counts = summarize(entries);

  return (
    <div className="space-y-4">
      <SplitLayout>
        <ToolPanel title="Left (original)" bodyClassName="p-0">
          <Textarea
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            placeholder="Paste the original JSON…"
            className="min-h-[240px] rounded-none border-0 font-mono focus-visible:ring-0"
          />
        </ToolPanel>
        <ToolPanel title="Right (changed)" bodyClassName="p-0">
          <Textarea
            value={right}
            onChange={(e) => setRight(e.target.value)}
            placeholder="Paste the JSON to compare…"
            className="min-h-[240px] rounded-none border-0 font-mono focus-visible:ring-0"
          />
        </ToolPanel>
      </SplitLayout>

      {left && !lp.ok && (
        <StatusNote status="error">
          Left JSON error at line {lp.error.line}, column {lp.error.column}: {lp.error.message}
        </StatusNote>
      )}
      {right && !rp.ok && (
        <StatusNote status="error">
          Right JSON error at line {rp.error.line}, column {rp.error.column}: {rp.error.message}
        </StatusNote>
      )}

      {bothValid && (
        <ToolPanel
          title="Structural diff"
          actions={
            <div className="flex items-center gap-3 text-xs">
              <span className="text-success">+{counts.added}</span>
              <span className="text-destructive">−{counts.removed}</span>
              <span className="text-[#9F70D7]">~{counts.changed}</span>
            </div>
          }
        >
          {entries.length === 0 ? (
            <div className="flex items-center justify-center gap-2 p-10 text-sm text-success">
              <CheckCircle2 className="size-4" /> The two documents are structurally identical.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {entries.map((e, i) => {
                const meta = KIND_STYLE[e.kind];
                const Icon = meta.icon;
                return (
                  <li key={i} className="flex items-start gap-3 px-4 py-2.5 text-sm">
                    <Icon className={cn("mt-0.5 size-4 shrink-0", meta.cls)} />
                    <div className="min-w-0 flex-1">
                      <code className="font-mono text-[13px] text-foreground">{e.path}</code>
                      <div className="mt-0.5 space-y-0.5 font-mono text-xs">
                        {e.kind !== "added" && (
                          <div className="text-destructive/90">− {preview(e.left)}</div>
                        )}
                        {e.kind !== "removed" && (
                          <div className="text-success/90">+ {preview(e.right)}</div>
                        )}
                      </div>
                    </div>
                    <span className={cn("shrink-0 text-[11px] uppercase tracking-wide", meta.cls)}>
                      {meta.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </ToolPanel>
      )}
    </div>
  );
}
