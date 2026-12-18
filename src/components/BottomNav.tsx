import Link from "next/link";
import { CheckSquare, ListIcon, PlusIcon } from "./ui/icons";

const tab =
  "flex h-[52px] w-[80px] flex-col items-center justify-center gap-0.5 text-base font-bold no-underline";

// Fixed to the bottom of the viewport; content sits in the same 480px column.
// Pages that use it add bottom padding (pb-28) so nothing hides behind it.
export function BottomNav({ current }: { current: "tracker" | "applied" }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-surface bg-bg"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto flex h-[76px] w-full max-w-[480px] items-center justify-around px-6">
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
