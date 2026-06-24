"use client";

import * as React from "react";
import { Command } from "cmdk";
import { Search, CornerDownLeft } from "lucide-react";
import { tools } from "@/src/tools/registry";
import { CATEGORIES } from "@/src/tools/types";
import { useUi } from "@/src/lib/ui-store";
import { hrefFor } from "@/src/components/app-link";
import { cn } from "@/src/lib/utils";

/**
 * Global ⌘K / Ctrl-K command palette — searches the registry and jumps to any
 * tool. Navigation is a full document load (see AppLink) to preserve the
 * no-network guarantee.
 */
export function CommandPalette() {
  const open = useUi((s) => s.paletteOpen);
  const setOpen = useUi((s) => s.setPaletteOpen);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        useUi.getState().togglePalette();
      }
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [setOpen]);

  const go = (id: string) => {
    setOpen(false);
    window.location.assign(hrefFor(`/tools/${id}`));
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-background/70 p-4 pt-[12vh] backdrop-blur-sm animate-fade-in"
      onClick={() => setOpen(false)}
    >
      <Command
        label="Command palette"
        className="w-full max-w-xl overflow-hidden rounded-xl border border-border bg-popover shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        loop
      >
        <div className="flex items-center gap-2.5 border-b border-border px-4">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <Command.Input
            autoFocus
            placeholder="Search tools…"
            className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/70"
          />
          <kbd className="hidden rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground sm:inline-block">
            ESC
          </kbd>
        </div>
        <Command.List className="max-h-[50vh] overflow-y-auto p-2">
          <Command.Empty className="px-3 py-8 text-center text-sm text-muted-foreground">
            No tools match.
          </Command.Empty>
          {Object.values(CATEGORIES).map((cat) => {
            const items = tools.filter((t) => t.category === cat.id);
            if (!items.length) return null;
            return (
              <Command.Group
                key={cat.id}
                heading={cat.label}
                className="mb-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-muted-foreground"
              >
                {items.map((t) => {
                  const Icon = t.icon;
                  return (
                    <Command.Item
                      key={t.id}
                      value={`${t.name} ${t.keywords.join(" ")}`}
                      onSelect={() => go(t.id)}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm",
                        "data-[selected=true]:bg-accent/12 data-[selected=true]:text-foreground",
                      )}
                    >
                      <Icon className="size-4 text-accent" />
                      <span className="flex-1">{t.name}</span>
                      {t.core && (
                        <span className="text-[10px] font-medium text-accent">CORE</span>
                      )}
                      <CornerDownLeft className="size-3.5 text-muted-foreground opacity-0 data-[selected=true]:opacity-100" />
                    </Command.Item>
                  );
                })}
              </Command.Group>
            );
          })}
        </Command.List>
      </Command>
    </div>
  );
}
