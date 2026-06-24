"use client";

import * as React from "react";
import { ArrowLeftRight, Trash2 } from "lucide-react";
import { encodeComponent, decodeComponent, encodeFull, decodeFull } from "./logic";
import { Button } from "@/src/components/ui/button";
import { Textarea } from "@/src/components/ui/textarea";
import { Select } from "@/src/components/ui/select";
import { CopyButton } from "@/src/components/tool/copy-button";
import { ToolPanel, StatusNote, SplitLayout, Stats } from "@/src/components/tool/parts";
import { Tabs, TabsList, TabsTrigger } from "@/src/components/ui/tabs";

type Mode = "encode" | "decode";
type Scope = "component" | "full";

export default function UrlEncodeTool() {
  const [mode, setMode] = React.useState<Mode>("encode");
  const [scope, setScope] = React.useState<Scope>("component");
  const [input, setInput] = React.useState("");

  const { output, error } = React.useMemo(() => {
    if (!input) return { output: "", error: "" };
    try {
      let result: string;
      if (mode === "encode") {
        result = scope === "component" ? encodeComponent(input) : encodeFull(input);
      } else {
        result = scope === "component" ? decodeComponent(input) : decodeFull(input);
      }
      return { output: result, error: "" };
    } catch (e) {
      return { output: "", error: (e as Error).message };
    }
  }, [input, mode, scope]);

  const swap = () => {
    if (output) setInput(output);
    setMode((m) => (m === "encode" ? "decode" : "encode"));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
          <TabsList>
            <TabsTrigger value="encode">Encode</TabsTrigger>
            <TabsTrigger value="decode">Decode</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2">
          <div className="w-44">
            <Select value={scope} onChange={(e) => setScope(e.target.value as Scope)} aria-label="Encoding mode">
              <option value="component">Component</option>
              <option value="full">Full URL</option>
            </Select>
          </div>
          <Button variant="outline" size="sm" onClick={swap}>
            <ArrowLeftRight className="size-4" />
            Swap
          </Button>
        </div>
      </div>

      <SplitLayout>
        <ToolPanel
          title={mode === "encode" ? "Plain text" : "Encoded input"}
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
            placeholder={
              mode === "encode"
                ? scope === "component"
                  ? "Type or paste a value to percent-encode…"
                  : "Type or paste a URL to encode…"
                : "Paste percent-encoded text to decode…"
            }
            className="min-h-[280px] rounded-none border-0 font-mono focus-visible:ring-0"
          />
        </ToolPanel>

        <ToolPanel title="Output" actions={<CopyButton value={output} />} bodyClassName="p-0">
          <Textarea
            value={output}
            readOnly
            placeholder="Result appears here…"
            className="min-h-[280px] rounded-none border-0 bg-muted/20 font-mono focus-visible:ring-0"
          />
        </ToolPanel>
      </SplitLayout>

      {error && <StatusNote status="error">{error}</StatusNote>}

      <Stats
        items={[
          { label: "input chars", value: input.length.toLocaleString() },
          { label: "output chars", value: output.length.toLocaleString() },
        ]}
      />
    </div>
  );
}
