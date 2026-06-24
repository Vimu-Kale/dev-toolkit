"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/src/lib/utils";

/**
 * A labelled panel — the building block of every tool: a header row with a
 * title and optional actions, over a content area.
 */
export function ToolPanel({
  title,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div className={cn("flex flex-col overflow-hidden rounded-lg border border-border bg-card", className)}>
      {(title || actions) && (
        <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border bg-muted/40 px-3">
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {title}
          </span>
          <div className="flex items-center gap-1">{actions}</div>
        </div>
      )}
      <div className={cn("flex-1", bodyClassName)}>{children}</div>
    </div>
  );
}

/** Inline error / success notice with a precise message. */
export function StatusNote({
  status,
  children,
  className,
}: {
  status: "error" | "ok";
  children: React.ReactNode;
  className?: string;
}) {
  if (!children) return null;
  const Icon = status === "error" ? AlertCircle : CheckCircle2;
  return (
    <div
      className={cn(
        "flex items-start gap-2 rounded-lg border px-3 py-2 text-sm",
        status === "error"
          ? "border-destructive/30 bg-destructive/10 text-destructive"
          : "border-success/30 bg-success/10 text-success",
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <span className="break-words">{children}</span>
    </div>
  );
}

/** A compact stat chip row (counts, lengths, etc.). */
export function Stats({ items }: { items: { label: string; value: React.ReactNode }[] }) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-1.5">
      {items.map((s) => (
        <div key={s.label} className="flex items-baseline gap-1.5 text-sm">
          <span className="font-mono font-medium tabular-nums text-foreground">{s.value}</span>
          <span className="text-xs text-muted-foreground">{s.label}</span>
        </div>
      ))}
    </div>
  );
}

/** Two-column responsive layout used by most encode/decode + transform tools. */
export function SplitLayout({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 lg:grid-cols-2">{children}</div>;
}

/** A field with an uppercase label above its control. */
export function Field({
  label,
  htmlFor,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between">
        <label
          htmlFor={htmlFor}
          className="text-xs font-medium uppercase tracking-wide text-muted-foreground"
        >
          {label}
        </label>
        {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
      </div>
      {children}
    </div>
  );
}
