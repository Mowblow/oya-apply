import Link from "next/link";
import { ThemeSync } from "./ThemeSync";
import { Logo } from "./ui/Logo";
import type { ThemePref } from "@/lib/theme";

export function AppHeader({ initial, theme }: { initial?: string; theme?: ThemePref }) {
  return (
    <div className="flex items-center justify-between md:hidden">
      {theme && <ThemeSync theme={theme} />}
      <Link href="/tracker" aria-label="Oya Apply, tracker" className="flex min-h-11 items-center">
        <Logo width={104} priority />
      </Link>
      <Link
        href="/profile"
        aria-label="Your profile"
        className="flex size-11 items-center justify-center rounded-full bg-surface font-bold text-ink no-underline hover:text-accent-press"
      >
        {initial || "?"}
      </Link>
    </div>
  );
}
