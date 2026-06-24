"use client";

import * as React from "react";
import {
  parseColor,
  toHex,
  toRgbString,
  toHslString,
  contrastRatio,
  wcagRating,
  type RGBA,
} from "./logic";
import { Input } from "@/src/components/ui/input";
import { CopyButton } from "@/src/components/tool/copy-button";
import { ToolPanel, StatusNote, Field } from "@/src/components/tool/parts";
import { cn } from "@/src/lib/utils";

/** Opaque hex (no alpha) — the value a native <input type=color> expects. */
function opaqueHex(c: RGBA): string {
  return toHex({ ...c, a: 1 });
}

function Badge({ label, pass }: { label: string; pass: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium",
        pass
          ? "border-success/30 bg-success/10 text-success"
          : "border-destructive/30 bg-destructive/10 text-destructive",
      )}
    >
      {label}
      <span className="font-mono">{pass ? "Pass" : "Fail"}</span>
    </span>
  );
}

function ColorField({ label, value }: { label: string; value: string }) {
  return (
    <Field label={label}>
      <div className="flex items-center gap-2">
        <Input value={value} readOnly className="font-mono" onFocus={(e) => e.target.select()} />
        <CopyButton value={value} />
      </div>
    </Field>
  );
}

export default function ColorTool() {
  const [input, setInput] = React.useState("#7133AE");

  const parsed = React.useMemo(() => {
    try {
      return { color: parseColor(input), error: "" as string };
    } catch (e) {
      return { color: null, error: (e as Error).message };
    }
  }, [input]);

  const color = parsed.color;

  // Foreground/background for the contrast checker default to the current
  // color (as foreground) on white, plus an independent black-vs-white pair
  // that the user can override.
  const [fg, setFg] = React.useState("#7133AE");
  const [bg, setBg] = React.useState("#FFFFFF");

  // Keep the contrast foreground in sync when a valid color is typed above.
  const lastValid = React.useRef(input);
  React.useEffect(() => {
    if (color) {
      lastValid.current = opaqueHex(color);
      setFg(opaqueHex(color));
    }
  }, [color]);

  const contrast = React.useMemo(() => {
    try {
      const f = parseColor(fg);
      const b = parseColor(bg);
      const ratio = contrastRatio(f, b);
      return { ratio, rating: wcagRating(ratio), fg: f, bg: b, error: "" as string };
    } catch (e) {
      return { ratio: 0, rating: null, fg: null, bg: null, error: (e as Error).message };
    }
  }, [fg, bg]);

  return (
    <div className="space-y-4">
      <ToolPanel title="Color">
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-stretch">
          <div
            className="h-28 w-full shrink-0 rounded-lg border border-border sm:w-40"
            style={{ background: color ? toRgbString(color) : "transparent" }}
            aria-label="Color preview"
          />
          <div className="flex flex-1 flex-col gap-3">
            <Field label="Input" hint="HEX, RGB or HSL">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={color ? opaqueHex(color) : "#000000"}
                  onChange={(e) => setInput(e.target.value)}
                  aria-label="Color picker"
                  className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-input bg-background p-1"
                />
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="#7133AE, rgb(113,51,174), hsl(270,55%,44%)…"
                  spellCheck={false}
                  aria-invalid={!!parsed.error}
                  className={cn(
                    "font-mono",
                    parsed.error && "border-destructive focus-visible:ring-destructive",
                  )}
                />
              </div>
            </Field>
            {parsed.error ? (
              <StatusNote status="error">{parsed.error}</StatusNote>
            ) : (
              color && (
                <div className="grid gap-3 sm:grid-cols-3">
                  <ColorField label="HEX" value={toHex(color)} />
                  <ColorField label="RGB" value={toRgbString(color)} />
                  <ColorField label="HSL" value={toHslString(color)} />
                </div>
              )
            )}
          </div>
        </div>
      </ToolPanel>

      <ToolPanel title="Contrast checker">
        <div className="space-y-4 p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Foreground">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={contrast.fg ? opaqueHex({ ...contrast.fg, a: 1 }) : "#000000"}
                  onChange={(e) => setFg(e.target.value)}
                  aria-label="Foreground picker"
                  className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-input bg-background p-1"
                />
                <Input
                  value={fg}
                  onChange={(e) => setFg(e.target.value)}
                  spellCheck={false}
                  className="font-mono"
                />
              </div>
            </Field>
            <Field label="Background">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={contrast.bg ? opaqueHex({ ...contrast.bg, a: 1 }) : "#ffffff"}
                  onChange={(e) => setBg(e.target.value)}
                  aria-label="Background picker"
                  className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-input bg-background p-1"
                />
                <Input
                  value={bg}
                  onChange={(e) => setBg(e.target.value)}
                  spellCheck={false}
                  className="font-mono"
                />
              </div>
            </Field>
          </div>

          {contrast.error || !contrast.rating ? (
            <StatusNote status="error">{contrast.error || "Enter two valid colors."}</StatusNote>
          ) : (
            <>
              <div
                className="grid min-h-24 place-items-center rounded-lg border border-border p-4 text-center"
                style={{
                  background: contrast.bg ? toRgbString(contrast.bg) : undefined,
                  color: contrast.fg ? toRgbString(contrast.fg) : undefined,
                }}
              >
                <div>
                  <p className="text-lg font-semibold">Almost before we knew it</p>
                  <p className="text-sm">we had left the ground.</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono text-2xl font-semibold tabular-nums text-[#9F70D7]">
                    {contrast.ratio.toFixed(2)}:1
                  </span>
                  <span className="text-xs text-muted-foreground">contrast ratio</span>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Normal text
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Badge label="AA" pass={contrast.rating.aaNormal} />
                    <Badge label="AAA" pass={contrast.rating.aaaNormal} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Large text
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Badge label="AA" pass={contrast.rating.aaLarge} />
                    <Badge label="AAA" pass={contrast.rating.aaaLarge} />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </ToolPanel>
    </div>
  );
}
