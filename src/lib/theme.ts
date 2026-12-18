// Theme preference: "system" follows the phone; "light"/"dark" force it.
// The resolved theme is a class on <html> ("dark" or "light"), set before first paint by
// THEME_SCRIPT and kept up to date by <ThemeWatcher>. This device's choice (localStorage) wins;
// the copy on the profile only seeds a device that has never chosen.
export type ThemePref = "system" | "light" | "dark";
export const THEME_KEY = "oya:theme";
const EVENT = "oya:theme";

export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}"),d=t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches),c=document.documentElement.classList;c.toggle("dark",d);c.toggle("light",!d)}catch(e){}`;

export function storedTheme(): ThemePref | null {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === "light" || t === "dark" || t === "system" ? t : null;
  } catch {
    return null;
  }
}

/** Put the resolved theme on <html>. */
export function resolveTheme(pref: ThemePref = storedTheme() ?? "system") {
  const dark = pref === "dark" || (pref === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  const c = document.documentElement.classList;
  c.toggle("dark", dark);
  c.toggle("light", !dark);
}

/** Save this device's choice and apply it now. */
export function applyTheme(pref: ThemePref) {
  try {
    localStorage.setItem(THEME_KEY, pref);
  } catch {
    // private mode: the setting still applies for this visit
  }
  resolveTheme(pref);
  window.dispatchEvent(new Event(EVENT));
}

/** For useSyncExternalStore: re-read when the choice changes here or in another tab. */
export function subscribeTheme(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
