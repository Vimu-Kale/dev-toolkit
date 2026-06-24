"use client";

import * as React from "react";
import { Search, ShieldOff, WifiOff, EyeOff, Lock, Clock3, X } from "lucide-react";
import { tools } from "@/src/tools/registry";
import { CATEGORIES, CATEGORY_ORDER, type ToolCategory } from "@/src/tools/types";
import { ToolCard } from "@/src/components/home/tool-card";
import { MindbowserMark } from "@/src/components/brand/logo";
import { Input } from "@/src/components/ui/input";
import { cn } from "@/src/lib/utils";
import { useRecents } from "@/src/lib/store";

const TRUST = [
  { icon: ShieldOff, label: "100% client-side" },
  { icon: WifiOff, label: "Works offline" },
  { icon: EyeOff, label: "No telemetry" },
  { icon: Lock, label: "Nothing leaves your device" },
];

export default function HomePage() {
  const [query, setQuery] = React.useState("");
  const [cat, setCat] = React.useState<ToolCategory | "all">("all");
  const recentIds = useRecents((s) => s.recent);
  const recentsEnabled = useRecents((s) => s.enabled);

  const q = query.trim().toLowerCase();
  const filtered = React.useMemo(() => {
    return tools.filter((t) => {
      if (cat !== "all" && t.category !== cat) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [q, cat]);

  const recentTools = recentsEnabled
    ? recentIds.map((id) => tools.find((t) => t.id === id)).filter(Boolean).slice(0, 4)
    : [];

  const searching = q.length > 0 || cat !== "all";

  return (
    <div>
      {/* ── Hero ───────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-border">
        <div
          className="pointer-events-none absolute inset-0 bg-dot-grid [background-size:22px_22px] opacity-60"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-32 -top-40 size-[34rem] rounded-full bg-brand-gradient opacity-[0.12] blur-3xl"
          aria-hidden
        />
        <div className="container relative max-w-5xl py-16 sm:py-24">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
            <MindbowserMark className="h-3.5 text-accent" />
            Internal developer toolkit · by Mindbowser
          </div>

          <h1 className="mt-6 max-w-3xl font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
            Stop pasting sensitive data into{" "}
            <span className="text-gradient">random websites.</span>
          </h1>

          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            DevKit runs entirely on your device — your data never leaves it. One trusted,
            in-house place for the small tools you use every day: Base64, JSON, JWT, hashing,
            diffing, conversions and more.
          </p>

          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2.5">
            {TRUST.map((t) => (
              <li key={t.label} className="flex items-center gap-1.5 text-sm text-foreground/80">
                <t.icon className="size-4 text-accent" />
                {t.label}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex max-w-xl items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tools — e.g. base64, jwt, json…"
                className="h-12 pl-11 text-base"
                aria-label="Search tools"
              />
            </div>
            <span className="hidden text-sm text-muted-foreground sm:block">
              {tools.length} tools
            </span>
          </div>
        </div>
      </section>

      <div className="container max-w-6xl py-10">
        {/* ── Category filter ──────────────────────────────────── */}
        <div className="mb-8 flex flex-wrap items-center gap-2">
          <CatPill active={cat === "all"} onClick={() => setCat("all")}>
            All
          </CatPill>
          {CATEGORY_ORDER.map((c) => (
            <CatPill key={c} active={cat === c} onClick={() => setCat(c)}>
              {CATEGORIES[c].label}
            </CatPill>
          ))}
          {searching && (
            <button
              onClick={() => {
                setQuery("");
                setCat("all");
              }}
              className="ml-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" /> Clear
            </button>
          )}
        </div>

        {/* ── Recently used ────────────────────────────────────── */}
        {!searching && recentTools.length > 0 && (
          <section className="mb-12">
            <div className="mb-3 flex items-center gap-2">
              <Clock3 className="size-4 text-muted-foreground" />
              <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Recently used
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {recentTools.map((t) => (
                <ToolCard key={t!.id} tool={t!} />
              ))}
            </div>
          </section>
        )}

        {/* ── Results ──────────────────────────────────────────── */}
        {searching ? (
          <FlatResults count={filtered.length}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((t) => (
                <ToolCard key={t.id} tool={t} />
              ))}
            </div>
          </FlatResults>
        ) : (
          CATEGORY_ORDER.map((c) => {
            const items = tools.filter((t) => t.category === c);
            if (!items.length) return null;
            return (
              <section key={c} className="mb-12 scroll-mt-20" id={c}>
                <div className="mb-4">
                  <h2 className="font-display text-lg font-semibold tracking-tight">
                    {CATEGORIES[c].label}
                  </h2>
                  <p className="text-sm text-muted-foreground">{CATEGORIES[c].blurb}</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((t) => (
                    <ToolCard key={t.id} tool={t} />
                  ))}
                </div>
              </section>
            );
          })
        )}
      </div>
    </div>
  );
}

function CatPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
        active
          ? "border-transparent bg-brand-gradient text-white shadow-sm"
          : "border-border bg-card text-muted-foreground hover:border-accent/40 hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function FlatResults({ count, children }: { count: number; children: React.ReactNode }) {
  return (
    <section>
      <p className="mb-4 text-sm text-muted-foreground">
        {count} {count === 1 ? "tool" : "tools"}
      </p>
      {count === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-16 text-center text-muted-foreground">
          No tools match your search.
        </div>
      ) : (
        children
      )}
    </section>
  );
}
