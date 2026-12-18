import Link from "next/link";
import { Logo } from "./ui/Logo";

export function AppHeader({ initial }: { initial?: string }) {
  return (
    <div className="flex items-center justify-between">
      <Link href="/tracker" aria-label="Oya Apply, tracker">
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
