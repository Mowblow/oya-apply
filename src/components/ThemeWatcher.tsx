"use client";

import { useEffect } from "react";
import { resolveTheme, subscribeTheme } from "@/lib/theme";

// Mounted once in the root layout: follows the phone's light/dark switch while the
// preference is "system", and picks up a change made in another tab.
export function ThemeWatcher() {
  useEffect(() => {
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const update = () => resolveTheme();
    update();
    mq.addEventListener("change", update);
    const unsubscribe = subscribeTheme(update);
    return () => {
      mq.removeEventListener("change", update);
      unsubscribe();
    };
  }, []);
  return null;
}
