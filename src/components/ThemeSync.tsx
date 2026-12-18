"use client";

import { useEffect } from "react";
import { applyTheme, storedTheme, type ThemePref } from "@/lib/theme";

// Seeds a device that has never picked a theme (e.g. signing in on a new phone) with the one
// saved on the profile. A choice already made on this device always wins: the profile copy
// can be out of date (a page rendered before the last save), and must never overwrite it.
export function ThemeSync({ theme }: { theme: ThemePref }) {
  useEffect(() => {
    if (storedTheme() === null && theme !== "system") applyTheme(theme);
  }, [theme]);
  return null;
}
