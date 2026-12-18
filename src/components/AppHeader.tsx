import Link from "next/link";
import { Logo } from "./ui/Logo";
import { sampleUser } from "@/lib/sample-data";

export function AppHeader() {
  return (
    <div className="flex items-center justify-between">
      <Link href="/tracker" aria-label="Oya Apply, tracker">
        <Logo width={104} priority />
      </Link>
      {/* Profile screen arrives in a later prompt. */}
      <Link
        href="/"
        aria-label="Your profile"
        className="flex size-11 items-center justify-center rounded-full bg-surface font-bold text-ink no-underline"
      >
        {sampleUser.initial}
      </Link>
    </div>
  );
}
