"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import { parseInBase, toBase, convertAll } from "./logic";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Select } from "@/src/components/ui/select";
import { CopyButton } from "@/src/components/tool/copy-button";
import { ToolPanel, StatusNote, Stats, Field } from "@/src/components/tool/parts";

/** The named presets; "custom" reveals a free numeric base input (2–36). */
const PRESETS: { value: string; label: string }[] = [
  { value: "2", label: "Binary (2)" },
  { value: "8", label: "Octal (8)" },
  { value: "10", label: "Decimal (10)" },
  { value: "16", label: "Hexadecimal (16)" },
  { value: "custom", label: "Custom…" },
];

const STANDARD_BASES: { key: keyof ReturnType<typeof convertAll>; label: string; base: number }[] = [
  { key: "binary", label: "Binary", base: 2 },
  { key: "octal", label: "Octal", base: 8 },
  { key: "decimal", label: "Decimal", base: 10 },
  { key: "hex", label: "Hexadecimal", base: 16 },
];

export default function NumberBaseTool() {
  const [value, setValue] = React.useState("");
  const [fromPreset, setFromPreset] = React.useState("10");
  const [customFrom, setCustomFrom] = React.useState("3");
  const [targetBase, setTargetBase] = React.useState("32");

  const fromBase =
    fromPreset === "custom" ? Number(customFrom) : Number(fromPreset);

  // Parse once; everything downstream derives from the resulting BigInt.
  const parsed = React.useMemo(() => {
    if (!value.trim()) return { ok: true as const, n: null as bigint | null };
    try {
      return { ok: true as const, n: parseInBase(value, fromBase) };
    } catch (e) {
      return { ok: false as const, error: (e as Error).message };
    }
  }, [value, fromBase]);

  const standard = React.useMemo(() => {
    if (!parsed.ok || parsed.n === null) return null;
    return convertAll(toBase(parsed.n, 10), 10);
  }, [parsed]);

  const target = React.useMemo(() => {
    if (!parsed.ok || parsed.n === null) return { value: "", error: "" };
    const b = Number(targetBase);
    try {
      return { value: toBase(parsed.n, b), error: "" };
    } catch (e) {
      return { value: "", error: (e as Error).message };
    }
  }, [parsed, targetBase]);

  return (
    <div className="space-y-4">
      <ToolPanel title="Input value" bodyClassName="space-y-4 p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <Field label="Value" htmlFor="nb-value" hint="optional leading − for negatives">
            <Input
              id="nb-value"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="e.g. 255, ff, 11111111…"
              className="font-mono"
              autoComplete="off"
              spellCheck={false}
            />
          </Field>

          <div className="flex items-end gap-2">
            <Field label="From base" htmlFor="nb-from" className="w-40">
              <Select
                id="nb-from"
                value={fromPreset}
                onChange={(e) => setFromPreset(e.target.value)}
              >
                {PRESETS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </Select>
            </Field>

            {fromPreset === "custom" && (
              <Field label="Base" htmlFor="nb-from-custom" className="w-24">
                <Input
                  id="nb-from-custom"
                  type="number"
                  min={2}
                  max={36}
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className="font-mono tabular-nums"
                />
              </Field>
            )}

            <Button
              variant="ghost"
              size="icon"
              title="Clear"
              onClick={() => setValue("")}
              disabled={!value}
            >
              <Trash2 />
            </Button>
          </div>
        </div>
      </ToolPanel>

      {!parsed.ok && <StatusNote status="error">{parsed.error}</StatusNote>}

      <ToolPanel title="Standard bases" bodyClassName="grid gap-4 p-4 sm:grid-cols-2">
        {STANDARD_BASES.map(({ key, label, base }) => {
          const out = standard ? standard[key] : "";
          return (
            <Field key={key} label={`${label} (base ${base})`}>
              <div className="flex items-center gap-2">
                <Input
                  readOnly
                  value={out}
                  placeholder="—"
                  className="bg-muted/20 font-mono tabular-nums"
                />
                <CopyButton value={out} />
              </div>
            </Field>
          );
        })}
      </ToolPanel>

      <ToolPanel title="Custom target base" bodyClassName="grid gap-4 p-4 sm:grid-cols-[8rem_1fr]">
        <Field label="Target base" htmlFor="nb-target" hint="2–36">
          <Input
            id="nb-target"
            type="number"
            min={2}
            max={36}
            value={targetBase}
            onChange={(e) => setTargetBase(e.target.value)}
            className="font-mono tabular-nums"
          />
        </Field>
        <Field label={`Value in base ${targetBase || "?"}`}>
          <div className="flex items-center gap-2">
            <Input
              readOnly
              value={target.value}
              placeholder="—"
              className="bg-muted/20 font-mono tabular-nums"
            />
            <CopyButton value={target.value} />
          </div>
        </Field>
      </ToolPanel>

      {parsed.ok && parsed.n !== null && target.error && (
        <StatusNote status="error">{target.error}</StatusNote>
      )}

      <Stats
        items={[
          { label: "from base", value: Number.isFinite(fromBase) ? fromBase : "—" },
          { label: "decimal digits", value: standard ? standard.decimal.replace("-", "").length : 0 },
          { label: "bits", value: standard ? standard.binary.replace("-", "").length : 0 },
        ]}
      />
    </div>
  );
}
