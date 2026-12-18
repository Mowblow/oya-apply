import { OVERALL_LABEL, type EligibilityItem, type Overall } from "@/lib/types";

const RESULT = {
  meets: { mark: "✓", label: "You meet this", cls: "bg-done-bg text-on-done" },
  does_not_meet: { mark: "✕", label: "You don’t meet this", cls: "bg-ink text-bg" },
  unsure: { mark: "?", label: "Not sure", cls: "bg-surface text-ink" },
} as const;

const OVERALL: Record<Overall, { mark: string; cls: string; note: string }> = {
  qualify: { mark: "✓", cls: "bg-done-bg text-on-done", note: "Your profile meets every rule we found." },
  check: { mark: "?", cls: "bg-surface text-ink", note: "Some rules need a closer look. See below." },
  not_qualify: { mark: "✕", cls: "bg-ink text-bg", note: "At least one rule rules you out. See below." },
  no_rules: { mark: "–", cls: "bg-surface text-ink", note: "The post doesn’t say who can apply. Read it to be sure." },
};

/** The overall answer. "lg" is the summary card on Detail, sized to sit beside the deadline. */
export function OverallResult({ overall, size = "md" }: { overall: Overall; size?: "md" | "lg" }) {
  const o = OVERALL[overall];
  if (size === "lg")
    return (
      <div className={`flex h-full items-center gap-4 rounded-card p-5 ${o.cls}`}>
        <span aria-hidden="true" className="font-display text-countdown leading-none font-extrabold">
          {o.mark}
        </span>
        <div>
          <div className="font-display text-title leading-[1.15] font-extrabold">{OVERALL_LABEL[overall]}</div>
          <div className="mt-1">{o.note}</div>
        </div>
      </div>
    );
  return (
    <div className={`flex items-center gap-3 rounded-xl p-3 ${o.cls}`}>
      <span aria-hidden="true" className="font-display text-2xl leading-none font-extrabold">
        {o.mark}
      </span>
      <div>
        <div className="text-lg font-bold">{OVERALL_LABEL[overall]}</div>
        <div>{o.note}</div>
      </div>
    </div>
  );
}

export function EligibilityList({ items }: { items: EligibilityItem[] }) {
  return (
    <ul className="flex flex-col gap-4">
      {items.map((it, i) => {
        const r = RESULT[it.result ?? "unsure"];
        return (
          <li key={i} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className={`flex size-7 shrink-0 items-center justify-center rounded-full text-base font-bold ${r.cls}`}
            >
              {r.mark}
            </span>
            <div className="min-w-0">
              <div className="leading-[1.35] font-bold">{it.criterion}</div>
              <div className="mt-0.5 font-bold">{r.label}</div>
              {it.reason && <div className="mt-0.5 leading-normal text-muted">{it.reason}</div>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
