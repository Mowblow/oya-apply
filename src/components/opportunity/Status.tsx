import { OVERALL_LABEL, overallFrom, type EligibilityItem, type NeedItem, type Overall } from "@/lib/types";

const PILL: Record<Overall, { mark: string; cls: string }> = {
  qualify: { mark: "✓", cls: "bg-done-bg text-on-done" },
  check: { mark: "?", cls: "bg-card text-ink border-[1.5px] border-line" },
  not_qualify: { mark: "✕", cls: "bg-ink text-bg" },
  no_rules: { mark: "–", cls: "bg-card text-muted border-[1.5px] border-line" },
};

/** Compact eligibility result ("You qualify", "Check these", …) for lists and summaries. */
export function EligibilityPill({
  overall,
  eligibility,
  quiet = false,
}: {
  overall: Overall | null;
  eligibility?: EligibilityItem[];
  /** In lists: say nothing when the post has no rules, so real results stand out. */
  quiet?: boolean;
}) {
  const o = overall ?? overallFrom(eligibility ?? []);
  if (quiet && o === "no_rules") return null;
  const p = PILL[o];
  return (
    <span className={`inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 py-0.5 font-bold whitespace-nowrap ${p.cls}`}>
      <span aria-hidden="true">{p.mark}</span>
      {OVERALL_LABEL[o]}
    </span>
  );
}

/** "1 of 3 done" with a bar. Nothing when the post lists nothing to submit. */
export function NeedsProgress({ items, className = "" }: { items: NeedItem[] | null; className?: string }) {
  const list = items ?? [];
  if (!list.length) return null;
  const done = list.filter((n) => n.done).length;
  const pct = Math.round((done / list.length) * 100);
  return (
    <span className={`flex min-w-0 flex-col gap-1 ${className}`}>
      <span className="whitespace-nowrap">
        {done} of {list.length} done
      </span>
      <span aria-hidden="true" className="block h-1.5 w-full max-w-40 overflow-hidden rounded-full bg-current/15">
        <span className="block h-full rounded-full bg-current" style={{ width: `${pct}%` }} />
      </span>
    </span>
  );
}
