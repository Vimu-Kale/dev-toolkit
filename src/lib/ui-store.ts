"use client";

import { create } from "zustand";

interface UiStore {
  paletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
  togglePalette: () => void;
}

/** Cross-component UI state for the global command palette (⌘K). */
export const useUi = create<UiStore>((set, get) => ({
  paletteOpen: false,
  setPaletteOpen: (paletteOpen) => set({ paletteOpen }),
  togglePalette: () => set({ paletteOpen: !get().paletteOpen }),
}));
