import { Logo } from "@/components/ui/Logo";
import { Swoosh } from "@/components/ui/Swoosh";
import { Screen } from "@/components/ui/Screen";
import { Suspense } from "react";
import { SignInPanel } from "@/components/SignInPanel";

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
        <h2 className="mb-3 text-base font-bold text-muted">What a saved opportunity looks like</h2>
        <div className="flex items-center gap-3 rounded-xl bg-card p-3">
          <div className="flex size-[72px] shrink-0 flex-col items-center justify-center rounded-lg bg-urgent text-center text-on-fill">
            <span className="font-display text-2xl leading-none font-extrabold">2</span>
            <span className="text-base leading-tight font-bold">days left</span>
          </div>
          <div className="min-w-0">
            <div className="leading-[1.3] font-bold">Bright Futures Undergraduate Scholarship</div>
            <div className="mt-0.5 text-muted">Reminder emails Wed and Thu, 9am</div>
          </div>
        </div>
      </section>

      <div className="mt-auto flex flex-col gap-3 pt-8">
        <Suspense fallback={<div className="h-[230px]" aria-busy="true" />}>
          <SignInPanel appUrl={process.env.APP_URL ?? ""} />
        </Suspense>
        <p className="mt-1 text-center text-muted">Free to use.</p>
      </div>
    </Screen>
  );
}
