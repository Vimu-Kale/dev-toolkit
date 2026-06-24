"use client";

import * as React from "react";
import { Eye, EyeOff, Trash2, Loader2, Fingerprint } from "lucide-react";
import { computeHmac, HMAC_ALGORITHMS, type HmacAlgorithm } from "./logic";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";
import { Button } from "@/src/components/ui/button";
import { Select } from "@/src/components/ui/select";
import { CopyButton } from "@/src/components/tool/copy-button";
import { ToolPanel, StatusNote, Field } from "@/src/components/tool/parts";

export default function HmacTool() {
  const [key, setKey] = React.useState("");
  const [showKey, setShowKey] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const [algorithm, setAlgorithm] = React.useState<HmacAlgorithm>("SHA-256");
  const [result, setResult] = React.useState<{ hex: string; base64: string } | null>(null);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  // Debounced live computation: recompute shortly after inputs settle.
  React.useEffect(() => {
    let cancelled = false;
    if (!key || !message) {
      setResult(null);
      setError("");
      setBusy(false);
      return;
    }
    setBusy(true);
    const id = setTimeout(async () => {
      try {
        const out = await computeHmac(algorithm, key, message);
        if (!cancelled) {
          setResult(out);
          setError("");
        }
      } catch (e) {
        if (!cancelled) {
          setError((e as Error).message);
          setResult(null);
        }
      } finally {
        if (!cancelled) setBusy(false);
      }
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [key, message, algorithm]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <Field label="Secret key" hint="Never stored or transmitted">
          <div className="relative">
            <Input
              type={showKey ? "text" : "password"}
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="Enter the shared secret…"
              className="pr-10 font-mono"
              autoComplete="off"
            />
            <button
              type="button"
              onClick={() => setShowKey((s) => !s)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label={showKey ? "Hide key" : "Show key"}
            >
              {showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>

        <Field label="Algorithm" className="sm:w-44">
          <Select
            value={algorithm}
            onChange={(e) => setAlgorithm(e.target.value as HmacAlgorithm)}
          >
            {HMAC_ALGORITHMS.map((algo) => (
              <option key={algo} value={algo}>
                HMAC-{algo}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <ToolPanel
        title="Message"
        actions={
          <>
            {busy && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
            <Button
              variant="ghost"
              size="icon-sm"
              title="Clear"
              onClick={() => setMessage("")}
              disabled={!message}
            >
              <Trash2 />
            </Button>
          </>
        }
        bodyClassName="p-0"
      >
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Message to authenticate…"
          className="min-h-[160px] rounded-none border-0 font-mono focus-visible:ring-0"
        />
      </ToolPanel>

      {error && <StatusNote status="error">{error}</StatusNote>}

      <ToolPanel
        title="HMAC (hex)"
        actions={<CopyButton value={result?.hex ?? ""} />}
        bodyClassName="p-3.5"
      >
        <code className="block break-all font-mono text-sm text-foreground">
          {result?.hex || <span className="text-muted-foreground/60">Result appears here…</span>}
        </code>
      </ToolPanel>

      <ToolPanel
        title="HMAC (base64)"
        actions={<CopyButton value={result?.base64 ?? ""} />}
        bodyClassName="p-3.5"
      >
        <code className="block break-all font-mono text-sm text-foreground">
          {result?.base64 || (
            <span className="text-muted-foreground/60">Result appears here…</span>
          )}
        </code>
      </ToolPanel>

      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Fingerprint className="size-3.5 text-accent" />
        Keyed-hash MAC computed locally via the Web Crypto API.
      </div>
    </div>
  );
}
