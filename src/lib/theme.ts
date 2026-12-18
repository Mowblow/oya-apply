// Theme preference: "system" follows the phone; "light"/"dark" set html[data-theme].
export type ThemePref = "system" | "light" | "dark";
export const THEME_KEY = "oya:theme";

export function applyTheme(pref: ThemePref) {
  const root = document.documentElement;
  if (pref === "system") delete root.dataset.theme;
  else root.dataset.theme = pref;
  try {
    localStorage.setItem(THEME_KEY, pref);
  } catch {
    // private mode: the setting still applies for this visit
  }
}
