"use client";

import * as React from "react";
import { Trash2, ArrowDownAZ, ArrowUpAZ } from "lucide-react";
import { applyPipeline, type PipelineOptions } from "./logic";
import { Button } from "@/src/components/ui/button";
import { Textarea } from "@/src/components/ui/textarea";
import { Switch } from "@/src/components/ui/switch";
import { CopyButton } from "@/src/components/tool/copy-button";
import { ToolPanel, SplitLayout, Stats } from "@/src/components/tool/parts";

type SortDir = "none" | "asc" | "desc";

const countLines = (text: string) => (text === "" ? 0 : text.split(/\r?\n/).length);

/** A labelled toggle switch used throughout the toolbar. */
function Toggle({
  checked,
  onCheckedChange,
  children,
  disabled,
}: {
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <label
      className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground data-[disabled=true]:opacity-50"
      data-disabled={disabled}
    >
      <Switch checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} />
      {children}
    </label>
  );
}

export default function TextLinesTool() {
  const [input, setInput] = React.useState("");
  const [sort, setSort] = React.useState<SortDir>("none");
  const [caseInsensitive, setCaseInsensitive] = React.useState(false);
  const [dedupe, setDedupe] = React.useState(false);
  const [reverse, setReverse] = React.useState(false);
  const [trim, setTrim] = React.useState(false);
  const [removeEmpty, setRemoveEmpty] = React.useState(false);
  const [number, setNumber] = React.useState(false);

  const output = React.useMemo(() => {
    const opts: PipelineOptions = {
      trim,
      removeEmpty,
      dedupe,
      sort: sort !== "none",
      sortDesc: sort === "desc",
      caseInsensitive,
      reverse,
      number,
    };
    return applyPipeline(input, opts);
  }, [input, sort, caseInsensitive, dedupe, reverse, trim, removeEmpty, number]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-lg border border-border bg-muted/30 px-3.5 py-3">
        <div className="flex items-center gap-1">
          <Button
            variant={sort === "asc" ? "accent" : "outline"}
            size="sm"
            onClick={() => setSort((s) => (s === "asc" ? "none" : "asc"))}
          >
            <ArrowDownAZ className="size-4" /> Sort A–Z
          </Button>
          <Button
            variant={sort === "desc" ? "accent" : "outline"}
            size="sm"
            onClick={() => setSort((s) => (s === "desc" ? "none" : "desc"))}
          >
            <ArrowUpAZ className="size-4" /> Sort Z–A
          </Button>
        </div>

        <Toggle
          checked={caseInsensitive}
          onCheckedChange={setCaseInsensitive}
          disabled={sort === "none"}
        >
          Case-insensitive
        </Toggle>

        <div className="h-5 w-px bg-border" aria-hidden />

        <Toggle checked={dedupe} onCheckedChange={setDedupe}>
          Dedupe
        </Toggle>
        <Toggle checked={reverse} onCheckedChange={setReverse}>
          Reverse order
        </Toggle>
        <Toggle checked={trim} onCheckedChange={setTrim}>
          Trim
        </Toggle>
        <Toggle checked={removeEmpty} onCheckedChange={setRemoveEmpty}>
          Remove empty
        </Toggle>
        <Toggle checked={number} onCheckedChange={setNumber}>
          Number lines
        </Toggle>
      </div>

      <SplitLayout>
        <ToolPanel
          title="Input"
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
            placeholder="Paste lines of text here…"
            className="min-h-[360px] rounded-none border-0 font-mono focus-visible:ring-0"
          />
        </ToolPanel>

        <ToolPanel title="Output" actions={<CopyButton value={output} />} bodyClassName="p-0">
          <Textarea
            value={output}
            readOnly
            placeholder="Result appears here…"
            className="min-h-[360px] rounded-none border-0 bg-muted/20 font-mono focus-visible:ring-0"
          />
        </ToolPanel>
      </SplitLayout>

      <Stats
        items={[
          { label: "input lines", value: countLines(input).toLocaleString() },
          { label: "output lines", value: countLines(output).toLocaleString() },
        ]}
      />
    </div>
  );
}
