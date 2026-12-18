import type { Opportunity } from "@/lib/sample-data";

const tone: Record<Opportunity["urgency"], string> = {
  urgent: "bg-urgent text-ink",
  soon: "bg-card text-ink",
  later: "bg-card text-muted",
  unknown: "bg-check text-ink",
  applied: "bg-done-bg text-done",
};

// The 60×60 countdown square: days left, "?" when no deadline, ✓ when applied.
export function DeadlineTile({ opp }: { opp: Pick<Opportunity, "urgency" | "daysLeft"> }) {
  const big = opp.urgency === "applied" ? "✓" : opp.daysLeft === null ? "?" : String(opp.daysLeft);
  const small =
    opp.urgency === "applied"
      ? "applied"
      : opp.daysLeft === null
        ? "add date"
        : opp.daysLeft === 1
          ? "day left"
          : "days left";
  return (
    <div
      className={`flex size-[60px] shrink-0 flex-col items-center justify-center rounded-lg ${tone[opp.urgency]}`}
    >
      <span className="font-display text-2xl leading-none font-extrabold tabular-nums">{big}</span>
      <span className="text-xs font-bold">{small}</span>
    </div>
  );
}
