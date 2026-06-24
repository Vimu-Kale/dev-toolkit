"use client";

import * as React from "react";
import { RefreshCw, KeyRound, ShieldCheck } from "lucide-react";
import {
  generatePassword,
  generatePassphrase,
  estimateEntropyBits,
  estimatePassphraseEntropyBits,
  strengthLabel,
  DEFAULT_PASSWORD_OPTIONS,
  type PasswordOptions,
  type StrengthLabel,
} from "./logic";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Switch } from "@/src/components/ui/switch";
import { CopyButton } from "@/src/components/tool/copy-button";
import { ToolPanel, StatusNote, Field } from "@/src/components/tool/parts";
import { Tabs, TabsList, TabsTrigger } from "@/src/components/ui/tabs";
import { cn } from "@/src/lib/utils";

type Mode = "password" | "passphrase";

const STRENGTH_STYLES: Record<StrengthLabel, { bar: string; text: string; pct: number }> = {
  Weak: { bar: "bg-destructive", text: "text-destructive", pct: 25 },
  Fair: { bar: "bg-brand-teal", text: "text-brand-teal", pct: 50 },
  Strong: { bar: "bg-accent", text: "text-accent", pct: 75 },
  Excellent: { bar: "bg-success", text: "text-success", pct: 100 },
};

function EntropyMeter({ bits }: { bits: number }) {
  const label = strengthLabel(bits);
  const style = STRENGTH_STYLES[label];
  // Visually cap the bar fill: drive it by bits up to ~128, but never below the
  // label's baseline so the colour and width agree.
  const pct = Math.max(style.pct, Math.min(100, Math.round((bits / 128) * 100)));
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">
          <span className="font-mono font-medium tabular-nums text-foreground">
            {bits.toFixed(1)}
          </span>{" "}
          bits of entropy
        </span>
        <span className={cn("font-medium", style.text)}>{label}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-all", style.bar)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function OptionSwitch({
  label,
  checked,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2.5 text-sm">
      <span className="text-foreground">{label}</span>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </label>
  );
}

export default function PasswordTool() {
  const [mode, setMode] = React.useState<Mode>("password");

  // Password options.
  const [opts, setOpts] = React.useState<PasswordOptions>(DEFAULT_PASSWORD_OPTIONS);
  const setOpt = <K extends keyof PasswordOptions>(key: K, value: PasswordOptions[K]) =>
    setOpts((o) => ({ ...o, [key]: value }));

  // Passphrase options.
  const [wordCount, setWordCount] = React.useState(4);
  const [separator, setSeparator] = React.useState("-");

  const [output, setOutput] = React.useState("");
  const [error, setError] = React.useState("");

  const noSetEnabled =
    !opts.lowercase && !opts.uppercase && !opts.numbers && !opts.symbols;

  const regenerate = React.useCallback(() => {
    try {
      if (mode === "password") {
        setOutput(generatePassword(opts));
      } else {
        setOutput(generatePassphrase(wordCount, separator));
      }
      setError("");
    } catch (e) {
      setOutput("");
      setError((e as Error).message);
    }
  }, [mode, opts, wordCount, separator]);

  // Generate on mount and whenever any option (or the mode) changes.
  React.useEffect(() => {
    regenerate();
  }, [regenerate]);

  const bits =
    mode === "password"
      ? estimateEntropyBits(opts)
      : estimatePassphraseEntropyBits(wordCount);

  return (
    <div className="space-y-4">
      <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
        <TabsList>
          <TabsTrigger value="password">
            <KeyRound className="size-3.5" /> Password
          </TabsTrigger>
          <TabsTrigger value="passphrase">Passphrase</TabsTrigger>
        </TabsList>
      </Tabs>

      <ToolPanel
        title="Generated secret"
        actions={
          <>
            <Button
              variant="ghost"
              size="icon-sm"
              title="Regenerate"
              onClick={regenerate}
            >
              <RefreshCw />
            </Button>
            <CopyButton value={output} />
          </>
        }
        bodyClassName="p-4"
      >
        <div className="break-all font-mono text-lg leading-snug text-foreground sm:text-xl">
          {output || <span className="text-muted-foreground/60">…</span>}
        </div>
      </ToolPanel>

      {error ? (
        <StatusNote status="error">{error}</StatusNote>
      ) : (
        <EntropyMeter bits={bits} />
      )}

      <Button variant="gradient" size="lg" onClick={regenerate} className="w-full sm:w-auto">
        <RefreshCw className="size-4" />
        Regenerate
      </Button>

      {mode === "password" ? (
        <div className="space-y-4 rounded-lg border border-border bg-muted/20 p-4">
          <Field label="Length" hint={<span className="font-mono tabular-nums">{opts.length}</span>}>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={8}
                max={64}
                value={opts.length}
                onChange={(e) => setOpt("length", Number(e.target.value))}
                className="h-2 flex-1 cursor-pointer appearance-none rounded-full bg-muted accent-accent"
                aria-label="Password length"
              />
              <Input
                type="number"
                min={8}
                max={64}
                value={opts.length}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (Number.isFinite(n)) {
                    setOpt("length", Math.min(64, Math.max(8, Math.round(n))));
                  }
                }}
                className="w-20 font-mono"
              />
            </div>
          </Field>

          <div className="grid gap-2 sm:grid-cols-2">
            <OptionSwitch
              label="Lowercase (a–z)"
              checked={opts.lowercase}
              onCheckedChange={(v) => setOpt("lowercase", v)}
            />
            <OptionSwitch
              label="Uppercase (A–Z)"
              checked={opts.uppercase}
              onCheckedChange={(v) => setOpt("uppercase", v)}
            />
            <OptionSwitch
              label="Numbers (0–9)"
              checked={opts.numbers}
              onCheckedChange={(v) => setOpt("numbers", v)}
            />
            <OptionSwitch
              label="Symbols (!@#…)"
              checked={opts.symbols}
              onCheckedChange={(v) => setOpt("symbols", v)}
            />
            <OptionSwitch
              label="Avoid ambiguous (O0Il1…)"
              checked={opts.avoidAmbiguous}
              onCheckedChange={(v) => setOpt("avoidAmbiguous", v)}
            />
          </div>

          {noSetEnabled && (
            <p className="text-xs text-muted-foreground">
              Enable at least one character set to generate a password.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4 rounded-lg border border-border bg-muted/20 p-4">
          <Field
            label="Words"
            hint={<span className="font-mono tabular-nums">{wordCount}</span>}
          >
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={3}
                max={10}
                value={wordCount}
                onChange={(e) => setWordCount(Number(e.target.value))}
                className="h-2 flex-1 cursor-pointer appearance-none rounded-full bg-muted accent-accent"
                aria-label="Word count"
              />
              <Input
                type="number"
                min={3}
                max={10}
                value={wordCount}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (Number.isFinite(n)) {
                    setWordCount(Math.min(10, Math.max(3, Math.round(n))));
                  }
                }}
                className="w-20 font-mono"
              />
            </div>
          </Field>

          <Field label="Separator">
            <Input
              value={separator}
              onChange={(e) => setSeparator(e.target.value)}
              placeholder="-"
              maxLength={3}
              className="w-28 font-mono"
            />
          </Field>
        </div>
      )}

      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5 text-accent" />
        Generated locally with crypto.getRandomValues — never stored or transmitted.
      </div>
    </div>
  );
}
