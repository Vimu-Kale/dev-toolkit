"use client";

import * as React from "react";
import nextDynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import { getTool } from "@/src/tools/registry";
import { ToolShell } from "./tool-shell";

/**
 * Loads a tool's UI as a browser-only chunk (ssr:false) so webview/DOM-only
 * code never runs during the static build, then wraps it in the shared shell.
 */
export function ToolView({ id }: { id: string }) {
  const tool = getTool(id);

  const Comp = React.useMemo(() => {
    if (!tool) return null;
    return nextDynamic(() => tool.load(), {
      ssr: false,
      loading: () => (
        <div className="grid place-items-center py-28">
          <Loader2 className="size-6 animate-spin text-accent" />
        </div>
      ),
    });
  }, [tool]);

  if (!tool || !Comp) {
    return (
      <div className="container py-28 text-center text-muted-foreground">Tool not found.</div>
    );
  }

  return (
    <ToolShell tool={tool}>
      <Comp />
    </ToolShell>
  );
}
