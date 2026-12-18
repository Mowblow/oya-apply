import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { Swoosh } from "@/components/ui/Swoosh";
import { Screen } from "@/components/ui/Screen";
import { DeadlineTile } from "@/components/DeadlineTile";
import { outlineButton, primaryButton } from "@/components/ui/styles";

// 1 · Welcome
export default function WelcomePage() {
  return (
    <Screen className="px-6 pt-12 pb-8">
      <Logo width={150} priority />
      <h1 className="mt-12 font-display text-[42px] leading-[1.05] font-extrabold tracking-[-0.8px] text-balance">
        Less saving. More <Swoosh>applying.</Swoosh>
      </h1>
      <p className="mt-6 text-[17px] leading-normal text-pretty text-muted">
        Share or paste any scholarship, internship or job you find. Oya Apply keeps the deadline and emails
        you before it closes.
      </p>

      <section aria-label="Example" className="mt-8 rounded-card bg-surface p-4">
        <h2 className="mb-3 text-sm font-bold text-muted">What a saved opportunity looks like</h2>
        <div className="flex items-center gap-3 rounded-xl bg-card p-3">
          <DeadlineTile opp={{ urgency: "urgent", daysLeft: 2 }} />
          <div className="min-w-0">
            <div className="leading-[1.3] font-bold">Bright Futures Undergraduate Scholarship</div>
            <div className="mt-0.5 text-sm text-muted">Reminder emails Wed and Thu, 9am</div>
          </div>
        </div>
      </section>

      <div className="mt-auto flex flex-col gap-3 pt-8">
        <Link href="/setup-email" className={primaryButton}>
          Continue with Google
        </Link>
        <Link href="/setup-email" className={outlineButton}>
          Email me a sign-in link
        </Link>
        <p className="mt-1 text-center text-sm text-muted">Free to use.</p>
      </div>
    </Screen>
  );
}
