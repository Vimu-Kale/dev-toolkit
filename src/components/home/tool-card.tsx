import { ArrowUpRight, Lock } from "lucide-react";
import type { ToolDef } from "@/src/tools/types";
import { AppLink } from "@/src/components/app-link";

export function ToolCard({ tool }: { tool: ToolDef }) {
  const Icon = tool.icon;
  return (
    <AppLink
      href={`/tools/${tool.id}`}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-lg hover:shadow-brand-purple/5"
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="grid size-10 place-items-center rounded-lg border border-border bg-foreground/[0.03] text-accent transition-colors group-hover:border-accent/40 group-hover:bg-accent/10">
          <Icon className="size-[18px]" />
        </div>
        <div className="flex items-center gap-1.5">
          {tool.core && (
            <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-accent">
              CORE
            </span>
          )}
          {tool.sensitive && (
            <span title="Handles sensitive data — stays local">
              <Lock className="size-3.5 text-muted-foreground" />
            </span>
          )}
        </div>
      </div>
      <h3 className="font-display text-[0.95rem] font-semibold leading-snug tracking-tight">
        {tool.name}
      </h3>
      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{tool.description}</p>
      <ArrowUpRight className="absolute right-3 top-3 size-4 text-accent opacity-0 transition-opacity group-hover:opacity-100" />
    </AppLink>
  );
}
