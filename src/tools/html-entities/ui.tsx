"use client";

import * as React from "react";
import { ArrowLeftRight, Trash2 } from "lucide-react";
import { encodeHtml, decodeHtml } from "./logic";
import { Button } from "@/src/components/ui/button";
import { Textarea } from "@/src/components/ui/textarea";
import { CopyButton } from "@/src/components/tool/copy-button";
import { ToolPanel, StatusNote, SplitLayout, Stats } from "@/src/components/tool/parts";
import { Tabs, TabsList, TabsTrigger } from "@/src/components/ui/tabs";

type Mode = "encode" | "decode";

export default function HtmlEntitiesTool() {
  const [mode, setMode] = React.useState<Mode>("encode");
  const [input, setInput] = React.useState("");

  const { output, error } = React.useMemo(() => {
    if (!input) return { output: "", error: "" };
    try {
      return {
        output: mode === "encode" ? encodeHtml(input) : decodeHtml(input),
        error: "",
      };
    } catch (e) {
      return { output: "", error: (e as Error).message };
    }
  }, [input, mode]);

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

        <Button variant="outline" size="sm" onClick={swap}>
          <ArrowLeftRight className="size-4" />
          Swap
        </Button>
      </div>

      <SplitLayout>
        <ToolPanel
          title={mode === "encode" ? "Plain text / HTML" : "Encoded input"}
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
                ? "Type or paste text to escape (e.g. <a href=\"x\">A&B</a>)…"
                : "Paste HTML entities to decode (e.g. &amp; &#x27; &#169;)…"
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
