import { Logo } from "./ui/Logo";
import { Screen } from "./ui/Screen";

// Onboarding and email setup (signed in, before the app). Phones: one column: logo, step,
// headline, then the form, whose buttons sit at the bottom via mt-auto.
// 1024px+: two panes. The left is a calm surface panel (logo, step, headline, preview) that stays
// in view; the right holds the form at a comfortable reading width.
export function SplitScreen({
  aside,
  children,
  step,
  preview,
}: {
  aside: React.ReactNode;
  children: React.ReactNode;
  step?: { n: number; of: number };
  /** Big screens only, at the bottom of the left panel. */
  preview?: React.ReactNode;
}) {
  return (
    <Screen className="lg:grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)]">
      <div className="flex flex-col px-page pt-[clamp(1.5rem,4dvh,2.5rem)] lg:sticky lg:top-0 lg:max-h-dvh lg:min-h-dvh lg:overflow-y-auto lg:bg-surface lg:py-10">
        <Logo width={130} priority />
        <div className="mt-[clamp(1.5rem,5dvh,3rem)] flex flex-col lg:my-auto lg:max-w-[34rem] lg:py-8">
          {step && (
            <div className="mb-3 flex flex-col gap-2">
              <p className="text-muted">
                Step {step.n} of {step.of}
              </p>
              <div aria-hidden="true" className="flex max-w-48 gap-1.5">
                {Array.from({ length: step.of }, (_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 flex-1 rounded-full ${i < step.n ? "bg-ink" : "bg-line"}`}
                  />
                ))}
              </div>
            </div>
          )}
          {aside}
        </div>
        {preview && (
          <div className="hidden lg:block lg:max-w-[34rem]">{preview}</div>
        )}
      </div>
      <div className="flex flex-1 flex-col px-page pb-8 lg:justify-center lg:py-[clamp(2.5rem,8dvh,5rem)]">
        <div className="flex w-full flex-1 flex-col lg:mx-auto lg:max-w-[36rem] lg:flex-none">
          {children}
        </div>
      </div>
    </Screen>
  );
}
