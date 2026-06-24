"use client";

import * as React from "react";
import { ArrowLeftRight, Trash2, Download, Upload } from "lucide-react";
import { encodeBase64, decodeBase64, encodeBytes } from "./logic";
import { Button } from "@/src/components/ui/button";
import { Textarea } from "@/src/components/ui/textarea";
import { Switch } from "@/src/components/ui/switch";
import { CopyButton } from "@/src/components/tool/copy-button";
import { ToolPanel, StatusNote, SplitLayout, Stats } from "@/src/components/tool/parts";
import { Tabs, TabsList, TabsTrigger } from "@/src/components/ui/tabs";
import { downloadBlob, formatBytes } from "@/src/lib/utils";
import { toast } from "@/src/components/ui/toast";

type Mode = "encode" | "decode";

export default function Base64Tool() {
  const [mode, setMode] = React.useState<Mode>("encode");
  const [input, setInput] = React.useState("");
  const [urlSafe, setUrlSafe] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const { output, error } = React.useMemo(() => {
    if (!input) return { output: "", error: "" };
    try {
      return {
        output: mode === "encode" ? encodeBase64(input, urlSafe) : decodeBase64(input),
        error: "",
      };
    } catch (e) {
      return { output: "", error: (e as Error).message };
    }
  }, [input, mode, urlSafe]);

  const swap = () => {
    if (output) setInput(output);
    setMode((m) => (m === "encode" ? "decode" : "encode"));
  };

  const onFile = async (file: File) => {
    const bytes = new Uint8Array(await file.arrayBuffer());
    setMode("encode");
    // Encode the raw file bytes directly to Base64.
    setInput("");
    const b64 = encodeBytes(bytes, urlSafe);
    // Stash the encoded result by switching to a "decode-less" display.
    setFileResult({ name: file.name, size: bytes.length, b64 });
    toast.success(`Encoded ${file.name}`);
  };

  const [fileResult, setFileResult] = React.useState<{
    name: string;
    size: number;
    b64: string;
  } | null>(null);

  const effectiveOutput = fileResult ? fileResult.b64 : output;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={mode} onValueChange={(v) => { setMode(v as Mode); setFileResult(null); }}>
          <TabsList>
            <TabsTrigger value="encode">Encode</TabsTrigger>
            <TabsTrigger value="decode">Decode</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-4">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
            <Switch checked={urlSafe} onCheckedChange={setUrlSafe} />
            URL-safe
          </label>
          <Button variant="outline" size="sm" onClick={swap}>
            <ArrowLeftRight className="size-4" />
            Swap
          </Button>
        </div>
      </div>

      <SplitLayout>
        <ToolPanel
          title={mode === "encode" ? "Text / file input" : "Base64 input"}
          actions={
            <>
              {mode === "encode" && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  title="Upload file"
                  onClick={() => fileRef.current?.click()}
                >
                  <Upload />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon-sm"
                title="Clear"
                onClick={() => {
                  setInput("");
                  setFileResult(null);
                }}
                disabled={!input && !fileResult}
              >
                <Trash2 />
              </Button>
            </>
          }
          bodyClassName="relative"
        >
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
          />
          <Textarea
            value={fileResult ? `[file: ${fileResult.name} — ${formatBytes(fileResult.size)}]` : input}
            onChange={(e) => {
              setFileResult(null);
              setInput(e.target.value);
            }}
            readOnly={!!fileResult}
            onDragOver={(e) => {
              if (mode === "encode") {
                e.preventDefault();
                setDragging(true);
              }
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              if (mode === "encode" && e.dataTransfer.files[0]) onFile(e.dataTransfer.files[0]);
            }}
            placeholder={
              mode === "encode"
                ? "Type or paste text, or drop a file to encode…"
                : "Paste Base64 to decode…"
            }
            className="min-h-[280px] rounded-none border-0 font-mono focus-visible:ring-0"
          />
          {dragging && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center bg-accent/10 text-sm font-medium text-accent">
              Drop file to encode
            </div>
          )}
        </ToolPanel>

        <ToolPanel
          title="Output"
          actions={
            <>
              <CopyButton value={effectiveOutput} />
              <Button
                variant="ghost"
                size="icon-sm"
                title="Download"
                disabled={!effectiveOutput}
                onClick={() =>
                  downloadBlob(
                    effectiveOutput,
                    mode === "encode" ? "encoded.b64.txt" : "decoded.txt",
                  )
                }
              >
                <Download />
              </Button>
            </>
          }
          bodyClassName="p-0"
        >
          <Textarea
            value={effectiveOutput}
            readOnly
            placeholder="Result appears here…"
            className="min-h-[280px] rounded-none border-0 bg-muted/20 font-mono focus-visible:ring-0"
          />
        </ToolPanel>
      </SplitLayout>

      {error && <StatusNote status="error">{error}</StatusNote>}

      <Stats
        items={[
          { label: "input chars", value: (fileResult ? fileResult.size : input.length).toLocaleString() },
          { label: "output chars", value: effectiveOutput.length.toLocaleString() },
        ]}
      />
    </div>
  );
}
