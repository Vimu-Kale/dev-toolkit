"use client";

import * as React from "react";
import { Search, Github, ShieldCheck } from "lucide-react";
import { DevKitLogo } from "@/src/components/brand/logo";
import { ThemeToggle } from "@/src/components/theme-toggle";
import { Button } from "@/src/components/ui/button";
import { AppLink } from "@/src/components/app-link";
import { useUi } from "@/src/lib/ui-store";

export function SiteHeader() {
  const togglePalette = useUi((s) => s.togglePalette);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="container flex h-16 items-center gap-4">
        <AppLink href="/" aria-label="DevKit home" className="shrink-0">
          <DevKitLogo showByline />
        </AppLink>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={togglePalette}
            className="group hidden h-9 items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 text-sm text-muted-foreground transition-colors hover:bg-muted sm:flex"
          >
            <Search className="size-4" />
            <span>Search tools…</span>
            <kbd className="ml-3 rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px]">
              ⌘K
            </kbd>
          </button>

          <Button
            variant="ghost"
            size="icon"
            className="sm:hidden"
            onClick={togglePalette}
            aria-label="Search tools"
          >
            <Search className="size-[18px]" />
          </Button>

          <span className="badge-local hidden lg:inline-flex">
            <ShieldCheck className="size-3.5" />
            On-device
          </span>

          <ThemeToggle />

          <Button variant="ghost" size="icon" asChild aria-label="Source">
            <a
              href="https://github.com/Vimu-Kale/dev-toolkit"
              target="_blank"
              rel="noreferrer noopener"
            >
              <Github className="size-[18px]" />
            </a>
          </Button>
        </div>
      </div>
    </header>
  );
}
