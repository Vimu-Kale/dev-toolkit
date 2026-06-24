"use client";

import * as React from "react";
import { RefreshCw, CopyCheck, Trash2 } from "lucide-react";
import { uuidV4, uuidV7, nanoid, validateUuid } from "./logic";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Select } from "@/src/components/ui/select";
import { Badge } from "@/src/components/ui/badge";
import { CopyButton } from "@/src/components/tool/copy-button";
import { ToolPanel, StatusNote, Field } from "@/src/components/tool/parts";
import { Tabs, TabsList, TabsTrigger } from "@/src/components/ui/tabs";

type Kind = "v4" | "v7" | "nanoid";
const COUNTS = [1, 5, 10, 25];

function generate(kind: Kind, count: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    out.push(kind === "v4" ? uuidV4() : kind === "v7" ? uuidV7() : nanoid());
  }
  return out;
}

export default function UuidTool() {
  const [kind, setKind] = React.useState<Kind>("v4");
  const [count, setCount] = React.useState(5);
  const [ids, setIds] = React.useState<string[]>([]);

  const regenerate = React.useCallback(() => {
    setIds(generate(kind, count));
  }, [kind, count]);

  // Generate on mount and whenever the kind / count changes.
  React.useEffect(() => {
    regenerate();
  }, [regenerate]);

  const allText = ids.join("\n");

  // ── Validator ──────────────────────────────────────────────────────────
  const [check, setCheck] = React.useState("");
  const validation = React.useMemo(() => {
    if (!check.trim()) return null;
    return validateUuid(check);
  }, [check]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Tabs value={kind} onValueChange={(v) => setKind(v as Kind)}>
          <TabsList>
            <TabsTrigger value="v4">UUID v4</TabsTrigger>
            <TabsTrigger value="v7">UUID v7</TabsTrigger>
            <TabsTrigger value="nanoid">NanoID</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-end gap-2">
          <div className="w-24">
            <Field label="Count">
              <Select
                value={String(count)}
                onChange={(e) => setCount(Number(e.target.value))}
                aria-label="Count"
              >
                {COUNTS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Button variant="gradient" onClick={regenerate}>
            <RefreshCw className="size-4" /> Generate
          </Button>
        </div>
      </div>

      <ToolPanel
        title={`${ids.length} ${kind === "nanoid" ? "NanoID" : kind.toUpperCase()}${ids.length === 1 ? "" : "s"}`}
        actions={
          <Button variant="ghost" size="sm" onClick={() => navigator.clipboard.writeText(allText)} disabled={!allText} title="Copy all">
            <CopyCheck className="size-4" /> Copy all
          </Button>
        }
        bodyClassName="divide-y divide-border"
      >
        {ids.map((id, i) => (
          <div key={`${id}-${i}`} className="flex items-center gap-2 px-3 py-1.5">
            <span className="flex-1 select-all break-all font-mono text-sm">{id}</span>
            <CopyButton value={id} />
          </div>
        ))}
      </ToolPanel>

      <div className="rounded-lg border border-border bg-muted/30 p-3.5">
        <Field label="Validate" htmlFor="uuid-check" hint="Check a UUID and detect its version">
          <div className="flex gap-2">
            <Input
              id="uuid-check"
              value={check}
              onChange={(e) => setCheck(e.target.value)}
              placeholder="Paste a UUID to validate…"
              className="font-mono"
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
            />
            {check && (
              <Button
                variant="ghost"
                size="icon"
                title="Clear"
                onClick={() => setCheck("")}
                aria-label="Clear"
              >
                <Trash2 />
              </Button>
            )}
          </div>
        </Field>

        {validation && (
          <div className="mt-3">
            {validation.valid ? (
              <StatusNote status="ok">
                <span className="inline-flex flex-wrap items-center gap-2">
                  Valid UUID
                  <Badge variant="success">version {validation.version}</Badge>
                </span>
              </StatusNote>
            ) : (
              <StatusNote status="error">Not a valid UUID.</StatusNote>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
