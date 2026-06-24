"use client";

import * as React from "react";
import { Eye, EyeOff, Lock, Unlock, Loader2, Trash2, ShieldCheck } from "lucide-react";
import { aesGcmEncrypt, aesGcmDecrypt, AES_GCM_INFO } from "./logic";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";
import { CopyButton } from "@/src/components/tool/copy-button";
import { ToolPanel, StatusNote, SplitLayout, Field } from "@/src/components/tool/parts";
import { Tabs, TabsList, TabsTrigger } from "@/src/components/ui/tabs";

type Mode = "encrypt" | "decrypt";

export default function EncryptTool() {
  const [mode, setMode] = React.useState<Mode>("encrypt");
  const [password, setPassword] = React.useState("");
  const [showPw, setShowPw] = React.useState(false);
  const [input, setInput] = React.useState("");
  const [output, setOutput] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const run = async () => {
    setError("");
    setOutput("");
    setBusy(true);
    try {
      const result =
        mode === "encrypt"
          ? await aesGcmEncrypt(password, input)
          : await aesGcmDecrypt(password, input);
      setOutput(result);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const reset = (m: Mode) => {
    setMode(m);
    setInput("");
    setOutput("");
    setError("");
  };

  return (
    <div className="space-y-4">
      <Tabs value={mode} onValueChange={(v) => reset(v as Mode)}>
        <TabsList>
          <TabsTrigger value="encrypt">
            <Lock className="size-3.5" /> Encrypt
          </TabsTrigger>
          <TabsTrigger value="decrypt">
            <Unlock className="size-3.5" /> Decrypt
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <Field label="Password" hint="Never stored or transmitted">
        <div className="relative">
          <Input
            type={showPw ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter a strong password…"
            className="pr-10 font-mono"
            autoComplete="off"
          />
          <button
            type="button"
            onClick={() => setShowPw((s) => !s)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label={showPw ? "Hide password" : "Show password"}
          >
            {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </Field>

      <SplitLayout>
        <ToolPanel
          title={mode === "encrypt" ? "Plaintext" : "Ciphertext (Base64)"}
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
              mode === "encrypt" ? "Text to encrypt…" : "Paste the Base64 ciphertext…"
            }
            className="min-h-[220px] rounded-none border-0 font-mono focus-visible:ring-0"
          />
        </ToolPanel>

        <ToolPanel
          title={mode === "encrypt" ? "Ciphertext (Base64)" : "Plaintext"}
          actions={<CopyButton value={output} />}
          bodyClassName="p-0"
        >
          <Textarea
            value={output}
            readOnly
            placeholder="Result appears here…"
            className="min-h-[220px] rounded-none border-0 bg-muted/20 font-mono focus-visible:ring-0"
          />
        </ToolPanel>
      </SplitLayout>

      {error && <StatusNote status="error">{error}</StatusNote>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="gradient" size="lg" onClick={run} disabled={busy || !password || !input}>
          {busy ? (
            <Loader2 className="size-4 animate-spin" />
          ) : mode === "encrypt" ? (
            <Lock className="size-4" />
          ) : (
            <Unlock className="size-4" />
          )}
          {mode === "encrypt" ? "Encrypt" : "Decrypt"}
        </Button>

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="size-3.5 text-accent" />
          {AES_GCM_INFO.cipher} · {AES_GCM_INFO.kdf}
        </div>
      </div>

      <div className="rounded-lg border border-border bg-muted/30 p-3.5 text-xs leading-relaxed text-muted-foreground">
        <span className="font-medium text-foreground">How it works.</span> A 256-bit key is derived
        from your password with {AES_GCM_INFO.kdf} using a fresh random salt, then used for
        AES-GCM (authenticated) encryption with a random IV. The output packs{" "}
        <code className="font-mono text-accent">{AES_GCM_INFO.layout}</code>, so decryption needs
        only your password. All of this runs in your browser via the Web Crypto API.
      </div>
    </div>
  );
}
