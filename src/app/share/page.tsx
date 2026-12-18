import type { Metadata } from "next";
import Link from "next/link";
import { Screen } from "@/components/ui/Screen";
import { primaryButton, quietButton } from "@/components/ui/styles";

export const metadata: Metadata = { title: "Reading the post" };

// A · Shared from WhatsApp: where the Android share sheet lands. Static for now;
// the share target and the AI reading come in later prompts.
export default function SharePage() {
  return (
    <Screen className="justify-center gap-3 px-8">
      <div role="status" className="font-display text-[30px] leading-[1.1] font-extrabold tracking-[-0.4px]">
        Reading the post…
      </div>
      <ul className="mt-2 flex flex-col gap-2 text-[17px]">
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="font-bold text-done">✓</span>Found the name
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="font-bold text-done">✓</span>Found a deadline
        </li>
        <li className="flex items-center gap-2 text-muted">
          <span
            aria-hidden="true"
            className="size-3.5 animate-spin rounded-full border-2 border-line border-t-accent"
          />
          Checking who can apply
        </li>
      </ul>
      <Link href="/add/confirm" className={`mt-8 ${primaryButton}`}>
        See what we found
      </Link>
      <Link href="/tracker" className={quietButton}>
        Cancel
      </Link>
    </Screen>
  );
}
