"use client";

import * as React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/src/lib/utils";

function Leaf({ value }: { value: unknown }) {
  if (typeof value === "string")
    return <span className="text-accent">&quot;{value}&quot;</span>;
  if (typeof value === "number")
    return <span className="text-[#9F70D7]">{String(value)}</span>;
  if (typeof value === "boolean")
    return <span className="text-[#9F70D7]">{String(value)}</span>;
  if (value === null) return <span className="text-muted-foreground">null</span>;
  return <span>{String(value)}</span>;
}

function Node({
  name,
  value,
  depth,
  isLast,
}: {
  name?: string;
  value: unknown;
  depth: number;
  isLast: boolean;
}) {
  const isContainer = value !== null && typeof value === "object";
  const [open, setOpen] = React.useState(depth < 2);

  const key = name !== undefined && (
    <span className="text-foreground/70">&quot;{name}&quot;</span>
  );

  if (!isContainer) {
    return (
      <div className="leading-6">
        {key}
        {key && <span className="text-muted-foreground">: </span>}
        <Leaf value={value} />
        {!isLast && <span className="text-muted-foreground">,</span>}
      </div>
    );
  }

  const entries = Array.isArray(value)
    ? value.map((v, i) => [String(i), v] as const)
    : Object.entries(value as Record<string, unknown>);
  const open_b = Array.isArray(value) ? "[" : "{";
  const close_b = Array.isArray(value) ? "]" : "}";

  return (
    <div className="leading-6">
      <button
        onClick={() => setOpen((o) => !o)}
        className="group inline-flex items-center gap-1 text-left hover:text-foreground"
      >
        <ChevronRight
          className={cn(
            "size-3.5 shrink-0 text-muted-foreground transition-transform",
            open && "rotate-90",
          )}
        />
        {key}
        {key && <span className="text-muted-foreground">: </span>}
        <span className="text-muted-foreground">{open_b}</span>
        {!open && (
          <span className="text-muted-foreground/70">
            {Array.isArray(value) ? `${entries.length} items` : `${entries.length} keys`}
            {close_b}
            {!isLast && ","}
          </span>
        )}
      </button>
      {open && (
        <div className="border-l border-border/60 pl-4">
          {entries.map(([k, v], i) => (
            <Node
              key={k}
              name={Array.isArray(value) ? undefined : k}
              value={v}
              depth={depth + 1}
              isLast={i === entries.length - 1}
            />
          ))}
        </div>
      )}
      {open && (
        <div className="leading-6 text-muted-foreground">
          {close_b}
          {!isLast && ","}
        </div>
      )}
    </div>
  );
}

export function JsonTree({ value }: { value: unknown }) {
  return (
    <div className="code-surface overflow-auto p-4">
      <Node value={value} depth={0} isLast />
    </div>
  );
}
