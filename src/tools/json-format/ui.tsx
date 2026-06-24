"use client";

import * as React from "react";
import { Trash2, Download, Wand2, Minimize2, ArrowDownAZ } from "lucide-react";
import { parseJson, formatJson, minifyJson, sortKeysDeep, describeJson } from "./logic";
import { JsonTree } from "./tree";
import { Button } from "@/src/components/ui/button";
import { Switch } from "@/src/components/ui/switch";
import { Select } from "@/src/components/ui/select";
import { CopyButton } from "@/src/components/tool/copy-button";
import { CodeEditor } from "@/src/components/tool/code-editor";
import { ToolPanel, StatusNote, SplitLayout, Stats } from "@/src/components/tool/parts";
import { Tabs, TabsList, TabsTrigger } from "@/src/components/ui/tabs";
import { downloadBlob, formatBytes } from "@/src/lib/utils";

const SAMPLE = `{
  "name": "DevKit",
  "clientSide": true,
  "tools": ["base64", "json", "jwt"],
  "meta": { "telemetry": null, "version": 1 }
}`;

export default function JsonFormatTool() {
  const [input, setInput] = React.useState("");
  const [indent, setIndent] = React.useState("2");
  const [sortKeys, setSortKeys] = React.useState(false);
  const [view, setView] = React.useState<"tree" | "text">("tree");

  const parsed = React.useMemo(() => parseJson(input), [input]);

  const value = parsed.ok ? (sortKeys ? sortKeysDeep(parsed.value) : parsed.value) : null;

  const formatted = React.useMemo(() => {
    if (!parsed.ok) return "";
    const ind = indent === "tab" ? "\t" : Number(indent);
    return JSON.stringify(value, null, ind);
  }, [parsed.ok, value, indent]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => parsed.ok && setInput(formatJson(value, indent === "tab" ? "\t" : Number(indent)))}
            disabled={!parsed.ok}
          >
            <Wand2 className="size-4" /> Beautify
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => parsed.ok && setInput(minifyJson(value))}
            disabled={!parsed.ok}
          >
            <Minimize2 className="size-4" /> Minify
          </Button>
          <label className="ml-1 flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
            <Switch checked={sortKeys} onCheckedChange={setSortKeys} />
            <ArrowDownAZ className="size-4" /> Sort keys
          </label>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-28">
            <Select value={indent} onChange={(e) => setIndent(e.target.value)} aria-label="Indent">
              <option value="2">2 spaces</option>
              <option value="4">4 spaces</option>
              <option value="tab">Tab</option>
            </Select>
          </div>
        </div>
      </div>

      <SplitLayout>
        <ToolPanel
          title="JSON input"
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
          <CodeEditor
            value={input}
            onChange={setInput}
            language="json"
            placeholder="Paste JSON here…"
            ariaLabel="JSON input"
            className="min-h-[420px]"
          />
        </ToolPanel>

        <ToolPanel
          title={
            <Tabs value={view} onValueChange={(v) => setView(v as "tree" | "text")}>
              <TabsList className="h-7">
                <TabsTrigger value="tree" className="h-5 text-xs">Tree</TabsTrigger>
                <TabsTrigger value="text" className="h-5 text-xs">Text</TabsTrigger>
              </TabsList>
            </Tabs>
          }
          actions={
            <>
              <CopyButton value={formatted} />
              <Button
                variant="ghost"
                size="icon-sm"
                title="Download"
                disabled={!formatted}
                onClick={() => downloadBlob(formatted, "formatted.json", "application/json")}
              >
                <Download />
              </Button>
            </>
          }
          bodyClassName="p-0"
        >
          {parsed.ok ? (
            view === "tree" ? (
              <div className="max-h-[420px] min-h-[420px] overflow-auto">
                <JsonTree value={value} />
              </div>
            ) : (
              <CodeEditor
                value={formatted}
                readOnly
                language="json"
                ariaLabel="Formatted JSON"
                className="min-h-[420px] bg-muted/20"
              />
            )
          ) : (
            <div className="grid min-h-[420px] place-items-center p-6 text-center text-sm text-muted-foreground">
              {input ? "Fix the error below to see formatted output." : "Output appears here…"}
            </div>
          )}
        </ToolPanel>
      </SplitLayout>

      {input && !parsed.ok && (
        <StatusNote status="error">
          JSON error at line {parsed.error.line}, column {parsed.error.column}: {parsed.error.message}
        </StatusNote>
      )}

      {parsed.ok && input && (
        <Stats
          items={[
            { label: "type", value: describeJson(value) },
            { label: "minified", value: formatBytes(minifyJson(value).length) },
            { label: "formatted", value: formatBytes(formatted.length) },
          ]}
        />
      )}
    </div>
  );
}
