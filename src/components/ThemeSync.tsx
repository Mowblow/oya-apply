"use client";

import { useEffect } from "react";
import { applyTheme, THEME_KEY, type ThemePref } from "@/lib/theme";

// Keeps this device in step with the theme saved on the profile (e.g. after signing in on a new phone).
export function ThemeSync({ theme }: { theme: ThemePref }) {
  useEffect(() => {
    let current: string | null = null;
    try {
      current = localStorage.getItem(THEME_KEY);
    } catch {}
    if ((current ?? "system") !== theme) applyTheme(theme);
  }, [theme]);
  return null;
}
