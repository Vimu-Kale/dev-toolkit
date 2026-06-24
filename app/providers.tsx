"use client";

import * as React from "react";
import { TooltipProvider } from "@/src/components/ui/tooltip";
import { Toaster } from "@/src/components/ui/toast";
import { CommandPalette } from "@/src/components/command-palette";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider delayDuration={200}>
      {children}
      <CommandPalette />
      <Toaster />
    </TooltipProvider>
  );
}
