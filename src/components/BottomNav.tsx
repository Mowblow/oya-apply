import Link from "next/link";
import { CheckSquare, ListIcon, PlusIcon } from "./ui/icons";

const tab =
  "flex h-[52px] w-[72px] flex-col items-center justify-center gap-0.5 text-[13px] font-bold no-underline";

export function BottomNav({ current }: { current: "tracker" | "applied" }) {
  return (
    <nav
      aria-label="Main"
      className="sticky bottom-0 mt-auto flex h-[76px] items-center justify-around bg-bg px-6 shadow-[0_-1px_0_var(--color-surface)]"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <Link
        href="/tracker"
        aria-current={current === "tracker" ? "page" : undefined}
        className={`${tab} ${current === "tracker" ? "text-ink" : "text-muted"} hover:text-accent-press`}
      >
        <ListIcon />
        Tracker
      </Link>
      <Link
        href="/add"
        aria-label="Add an opportunity"
        className="flex size-[60px] items-center justify-center rounded-full bg-accent text-white hover:bg-accent-press"
      >
        <PlusIcon />
      </Link>
      <Link
        href="/applied"
        aria-current={current === "applied" ? "page" : undefined}
        className={`${tab} ${current === "applied" ? "text-ink" : "text-muted"} hover:text-accent-press`}
      >
        <CheckSquare />
        Applied
      </Link>
    </nav>
  );
}
