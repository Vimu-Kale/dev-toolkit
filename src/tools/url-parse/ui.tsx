"use client";

import * as React from "react";
import { Trash2, Link2 } from "lucide-react";
import { parseUrl, type ParsedUrl } from "./logic";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { CopyButton } from "@/src/components/tool/copy-button";
import { ToolPanel, StatusNote, Field, Stats } from "@/src/components/tool/parts";

const SAMPLE = "https://user:pass@api.example.com:8443/v1/search?q=devkit&tag=a&tag=b#section";

/** The component rows shown for a valid URL, in display order. */
const COMPONENTS: { key: keyof ParsedUrl; label: string }[] = [
  { key: "protocol", label: "Protocol" },
  { key: "hostname", label: "Hostname" },
  { key: "port", label: "Port" },
  { key: "pathname", label: "Path" },
  { key: "search", label: "Query string" },
  { key: "hash", label: "Fragment" },
  { key: "origin", label: "Origin" },
  { key: "host", label: "Host" },
  { key: "username", label: "Username" },
  { key: "password", label: "Password" },
];

export default function UrlParseTool() {
  const [input, setInput] = React.useState("");

  const { parsed, error } = React.useMemo(() => {
    if (!input.trim()) return { parsed: null, error: "" };
    try {
      return { parsed: parseUrl(input), error: "" };
    } catch (e) {
      return { parsed: null, error: (e as Error).message };
    }
  }, [input]);

  return (
    <div className="space-y-4">
      <Field label="URL" htmlFor="url-input" hint="Parsed entirely in your browser">
        <div className="flex gap-2">
          <Input
            id="url-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="https://user:pass@host:8443/path?a=1&b=2#hash"
            className="font-mono"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
          />
          {!input && (
            <Button variant="outline" size="default" onClick={() => setInput(SAMPLE)}>
              Sample
            </Button>
          )}
          {input && (
            <Button
              variant="ghost"
              size="icon"
              title="Clear"
              onClick={() => setInput("")}
              aria-label="Clear"
            >
              <Trash2 />
            </Button>
          )}
        </div>
      </Field>

      {error && <StatusNote status="error">{error}</StatusNote>}

      {parsed && (
        <div className="grid gap-4 lg:grid-cols-2">
          <ToolPanel title="Components" bodyClassName="divide-y divide-border">
            {COMPONENTS.map(({ key, label }) => {
              const value = parsed[key] as string;
              return (
                <div key={key} className="flex items-center gap-2 px-3 py-2">
                  <span className="w-28 shrink-0 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {label}
                  </span>
                  <span className="flex-1 break-all font-mono text-sm">
                    {value ? (
                      value
                    ) : (
                      <span className="text-muted-foreground/60">—</span>
                    )}
                  </span>
                  {value && <CopyButton value={value} />}
                </div>
              );
            })}
          </ToolPanel>

          <ToolPanel
            title={`Query parameters (${parsed.params.length})`}
            bodyClassName="p-0"
          >
            {parsed.params.length === 0 ? (
              <div className="grid min-h-[120px] place-items-center p-6 text-center text-sm text-muted-foreground">
                No query parameters.
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="px-3 py-2 font-medium">Key</th>
                    <th className="px-3 py-2 font-medium">Value</th>
                    <th className="w-10 px-3 py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {parsed.params.map((p, i) => (
                    <tr key={`${p.key}-${i}`}>
                      <td className="break-all px-3 py-2 font-mono font-medium text-accent">
                        {p.key}
                      </td>
                      <td className="break-all px-3 py-2 font-mono">
                        {p.value || <span className="text-muted-foreground/60">(empty)</span>}
                      </td>
                      <td className="px-1 py-1 text-right">
                        <CopyButton value={p.value} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </ToolPanel>
        </div>
      )}

      {!parsed && !error && (
        <div className="flex items-center gap-2 rounded-lg border border-dashed border-border px-3.5 py-6 text-sm text-muted-foreground">
          <Link2 className="size-4 shrink-0 text-accent" />
          Paste a URL above to break it into its parts.
        </div>
      )}

      {parsed && (
        <Stats
          items={[
            { label: "params", value: parsed.params.length.toLocaleString() },
            { label: "length", value: parsed.href.length.toLocaleString() },
          ]}
        />
      )}
    </div>
  );
}
