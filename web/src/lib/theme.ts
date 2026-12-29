"use client";

import { useSyncExternalStore } from "react";
import { THEME_COLORS, THEME_KEY } from "@/constants/theme";

export const THEMES = ["light", "dark", "system"] as const;
export type Theme = (typeof THEMES)[number];

const listeners = new Set<() => void>();

const read = (): Theme => {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "light" || saved === "dark" ? saved : "system";
  } catch {
    return "system"; // Storage can be blocked. Then the choice is not kept.
  }
};

/** Paints the chosen theme. `THEME_SCRIPT` does the same before first paint. */
export const applyTheme = () => {
  const theme = read();
  const dark =
    theme === "dark" ||
    (theme === "system" &&
      matchMedia("(prefers-color-scheme: dark)").matches);
  const shown = dark ? "dark" : "light";
  document.documentElement.dataset.theme = shown;
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute("content", THEME_COLORS[shown]));
};

export const setTheme = (theme: Theme) => {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Not kept, see `read`.
  }
  applyTheme();
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  const onStorage = () => {
    applyTheme();
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage); // Changed in another tab.
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
};

/** What the visitor chose, not what "system" turns out to be. */
export const useTheme = () =>
  useSyncExternalStore<Theme>(subscribe, read, () => "system");
