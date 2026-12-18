import Link from "next/link";
import { CheckSquare, ListIcon, PlusIcon, UserIcon } from "./ui/icons";
import { Logo } from "./ui/Logo";
import { primaryButton } from "./ui/styles";

export type NavItem = "tracker" | "add" | "applied" | "profile";

const item = (on: boolean) =>
  `flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 font-bold no-underline ${
    on ? "bg-surface text-ink" : "text-muted hover:bg-surface hover:text-ink"
  }`;

// 768px and up: left sidebar in place of the bottom nav. Sticky, scrolls on short screens.
export function Sidebar({ current }: { current?: NavItem }) {
  const here = (k: NavItem) => (current === k ? ("page" as const) : undefined);
  return (
    <aside className="sticky top-0 hidden h-dvh flex-col gap-8 overflow-y-auto border-r border-surface px-3 py-6 md:flex">
      <Link href="/tracker" aria-label="Oya Apply, tracker" className="flex min-h-11 items-center self-start px-1">
        <Logo width={124} priority />
      </Link>
      <nav aria-label="Main" className="flex flex-col gap-1">
        <Link href="/tracker" aria-current={here("tracker")} className={item(current === "tracker")}>
          <ListIcon />
          Tracker
        </Link>
        <Link href="/add" aria-current={here("add")} className={`${primaryButton} my-2 px-3`}>
          <PlusIcon size={22} />
          Add opportunity
        </Link>
        <Link href="/applied" aria-current={here("applied")} className={item(current === "applied")}>
          <CheckSquare />
          Applied
        </Link>
        <Link href="/profile" aria-current={here("profile")} className={item(current === "profile")}>
          <UserIcon />
          Profile
        </Link>
      </nav>
    </aside>
  );
}
