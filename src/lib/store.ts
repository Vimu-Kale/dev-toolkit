"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type Theme = "dark" | "light";

interface ThemeStore {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
}

function applyTheme(theme: Theme) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
}

export const useTheme = create<ThemeStore>()(
  persist(
    (set, get) => ({
      theme: "dark", // dark-first per brand
      setTheme: (theme) => {
        applyTheme(theme);
        set({ theme });
      },
      toggleTheme: () => get().setTheme(get().theme === "dark" ? "light" : "dark"),
    }),
    {
      name: "devkit.theme",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state) applyTheme(state.theme);
      },
    },
  ),
);

/**
 * Recently-opened tools — IDs ONLY, never tool inputs/outputs. This is the
 * optional, clearly-labelled local activity convenience described in the
 * threat model: it records *which* tools were opened, never their data.
 */
interface RecentsStore {
  enabled: boolean;
  recent: string[]; // tool ids, most-recent first
  setEnabled: (v: boolean) => void;
  track: (id: string) => void;
  clear: () => void;
}

export const useRecents = create<RecentsStore>()(
  persist(
    (set, get) => ({
      enabled: true,
      recent: [],
      setEnabled: (enabled) => {
        if (!enabled) set({ recent: [] });
        set({ enabled });
      },
      track: (id) => {
        if (!get().enabled) return;
        set((s) => ({ recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 8) }));
      },
      clear: () => set({ recent: [] }),
    }),
    {
      name: "devkit.recents",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
