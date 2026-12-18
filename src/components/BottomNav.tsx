import Link from "next/link";
import { CheckSquare, ListIcon, PlusIcon } from "./ui/icons";

const tab =
  "flex min-h-[52px] min-w-[80px] flex-col items-center justify-center gap-0.5 font-bold no-underline";

// Phones only (under 768px): fixed to the bottom of the viewport. Pages that show it add bottom
// padding (AppShell's bottomNav) so nothing hides behind it. From 768px the Sidebar takes over.
export function BottomNav({ current }: { current: "tracker" | "applied" }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-surface bg-bg md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex w-full items-center justify-around px-page py-2">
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
          className="flex size-[60px] items-center justify-center rounded-full bg-accent text-on-accent hover:bg-accent-press"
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
      </div>
    </nav>
  );
}
