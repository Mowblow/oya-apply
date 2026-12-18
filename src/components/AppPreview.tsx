import { EligibilityPill, NeedsProgress } from "./opportunity/Status";
import type { NeedItem } from "@/lib/types";

const SAMPLE_NEEDS = [
  { done: true },
  { done: false },
  { done: false },
] as NeedItem[];

// A sample saved opportunity, shown on the welcome screen, beside onboarding and on Add (big screens).
// Static: the same pieces the tracker uses (countdown tile, eligibility, checklist progress).
export function AppPreview({ className = "", plain = false }: { className?: string; plain?: boolean }) {
  // plain: no panel of its own, for when it already sits on a surface (onboarding's side panel).
  return (
    <section
      aria-label="Example"
      className={`${plain ? "" : "rounded-card bg-surface p-[clamp(1rem,2vw,1.5rem)]"} ${className}`}
    >
      <h2 className="mb-3 text-base font-bold text-muted">
        What a saved opportunity looks like
      </h2>
      <div className="flex flex-col gap-3 rounded-xl border border-line bg-card p-[clamp(0.75rem,1.5vw,1.25rem)]">
        <div className="flex items-center gap-3">
          <div className="flex size-[72px] shrink-0 flex-col items-center justify-center rounded-lg bg-urgent text-center text-on-fill">
            <span className="font-display text-2xl leading-none font-extrabold">
              2
            </span>
            <span className="text-[1rem] leading-tight font-bold">
              days left
            </span>
          </div>
          <div className="min-w-0">
            <div className="text-muted">Scholarship</div>
            <div className="leading-[1.3] font-bold">
              Bright Futures Undergraduate Scholarship
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line pt-3">
          <EligibilityPill overall="qualify" />
          <NeedsProgress items={SAMPLE_NEEDS} className="min-w-32 text-muted" />
        </div>
        <div className="border-t border-line pt-3 text-muted">
          Reminder emails Wed and Thu, 9am
        </div>
      </div>
    </section>
  );
}

const SAMPLE_ROWS = [
  {
    big: "9",
    small: "days left",
    type: "Internship",
    title: "Summer Software Engineering Internship",
    overall: "check" as const,
  },
  {
    big: "21",
    small: "days left",
    type: "Grant",
    title: "Young Founders Seed Grant",
    overall: "qualify" as const,
  },
];

// The welcome page's product shot on big screens: the tracker as it looks with a few saved
// opportunities (the soonest made big, the rest as rows). Static sample data.
export function ProductShowcase({ className = "" }: { className?: string }) {
  return (
    <section
      aria-label="Example"
      className={`rounded-card bg-surface p-[clamp(1.25rem,2.5vw,2.5rem)] ${className}`}
    >
      <h2 className="text-base font-bold text-muted">
        What a saved opportunity looks like
      </h2>
      <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 gap-y-4 rounded-card bg-urgent p-5 text-on-fill">
        <span className="flex flex-col items-center leading-none">
          <span className="font-display text-countdown font-extrabold">2</span>
          <span className="mt-1 text-lg font-bold">days left</span>
        </span>
        <span className="min-w-0">
          <span className="block">Scholarship</span>
          <span className="mt-1 block font-display text-title leading-[1.15] font-extrabold">
            Bright Futures Undergraduate Scholarship
          </span>
          <span className="mt-2 block font-bold">
            Reminder emails Wed and Thu, 9am
          </span>
        </span>
        <span className="col-span-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <EligibilityPill overall="qualify" />
          <NeedsProgress items={SAMPLE_NEEDS} className="min-w-36" />
        </span>
      </div>
      <ul className="mt-4 rounded-card border border-line bg-card px-2 py-1">
        {SAMPLE_ROWS.map((r) => (
          <li
            key={r.title}
            className="flex items-center gap-3 border-t border-line px-2 py-3 first:border-t-0"
          >
            <span className="flex size-[72px] shrink-0 flex-col items-center justify-center rounded-lg bg-surface text-center">
              <span className="font-display text-2xl leading-none font-extrabold">
                {r.big}
              </span>
              <span className="text-[1rem] leading-tight font-bold">
                {r.small}
              </span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block leading-[1.3] font-bold">{r.title}</span>
              <span className="mt-0.5 block text-muted">{r.type}</span>
            </span>
            <span className="hidden xl:block">
              <EligibilityPill overall={r.overall} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
