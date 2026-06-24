"use client";

import * as React from "react";
import { ArrowLeft, ShieldCheck, Lock } from "lucide-react";
import type { ToolDef } from "@/src/tools/types";
import { CATEGORIES } from "@/src/tools/types";
import { tools } from "@/src/tools/registry";
import { AppLink } from "@/src/components/app-link";
import { useRecents } from "@/src/lib/store";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/src/components/ui/tooltip";

/**
 * Per-tool page chrome: breadcrumb, title, the "stays on device" badge, the
 * tool body, and related tools. Because navigation is a full document load,
 * every tool's in-memory state is discarded the moment you leave the page —
 * sensitive tools clear themselves by construction.
 */
export function ToolShell({ tool, children }: { tool: ToolDef; children: React.ReactNode }) {
  const track = useRecents((s) => s.track);
  React.useEffect(() => {
    track(tool.id);
  }, [tool.id, track]);

  const Icon = tool.icon;
  const category = CATEGORIES[tool.category];
  const related = tools
    .filter((t) => t.category === tool.category && t.id !== tool.id)
    .slice(0, 4);

  return (
    <div className="container max-w-6xl py-8">
      <AppLink
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        All tools
      </AppLink>

      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl border border-border bg-foreground/[0.03] text-accent">
            <Icon className="size-5" />
          </div>
          <div>
            <div className="mb-0.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {category.label}
            </div>
            <h1 className="font-display text-2xl font-semibold leading-tight tracking-tight">
              {tool.name}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{tool.description}</p>
          </div>
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <span className="badge-local shrink-0 cursor-default">
              {tool.sensitive ? <Lock className="size-3.5" /> : <ShieldCheck className="size-3.5" />}
              {tool.sensitive ? "Sensitive — stays local" : "Data stays on device"}
            </span>
          </TooltipTrigger>
          <TooltipContent className="max-w-xs">
            {tool.sensitive
              ? "Keys, tokens and crypto I/O are processed only in this browser, never transmitted, logged, or persisted — and cleared the moment you leave."
              : "This tool runs entirely on your device. Nothing you enter is sent anywhere."}
          </TooltipContent>
        </Tooltip>
      </div>

      <div className="animate-fade-in">{children}</div>

      {related.length > 0 && (
        <div className="mt-14">
          <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Related tools
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((t) => {
              const RIcon = t.icon;
              return (
                <AppLink
                  key={t.id}
                  href={`/tools/${t.id}`}
                  className="group flex items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5 transition-colors hover:border-accent/50 hover:bg-accent/5"
                >
                  <RIcon className="size-4 shrink-0 text-accent" />
                  <span className="truncate text-sm font-medium">{t.name}</span>
                </AppLink>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
