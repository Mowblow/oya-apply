import Link from "next/link";
import { ChevronLeft } from "./icons";

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="-ml-2 inline-flex min-h-11 items-center gap-1 self-start px-2 font-bold text-ink no-underline hover:text-accent-press"
    >
      <ChevronLeft />
      {children}
    </Link>
  );
}
