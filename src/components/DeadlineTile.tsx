import { timeLeft } from "@/lib/dates";

// The 60×60 countdown square: days left (hours on the last day), "?" with no deadline,
// ✓ when applied, "…" while we're still reading the post. Orange only when 3 days or less are left.
export function DeadlineTile({
  deadlineAt,
  applied = false,
  reading = false,
  now,
}: {
  deadlineAt: string | null;
  applied?: boolean;
  reading?: boolean;
  now?: import("luxon").DateTime;
}) {
  const left = timeLeft(deadlineAt, now);
  let big: string, small: string, tone: string;
  if (reading) [big, small, tone] = ["…", "reading", "bg-card text-muted"];
  else if (applied) [big, small, tone] = ["✓", "applied", "bg-done-bg text-on-done"];
  else if (!left) [big, small, tone] = ["?", "add date", "bg-card text-ink"];
  else if (left.closed) [big, small, tone] = ["–", "closed", "bg-card text-muted"];
  else [big, small, tone] = [left.big, left.small, left.urgent ? "bg-urgent text-on-fill" : "bg-card text-ink"];

  return (
    <div className={`flex size-[72px] shrink-0 flex-col items-center justify-center rounded-lg text-center ${tone}`}>
      <span aria-hidden={applied || undefined} className="font-display text-2xl leading-none font-extrabold tabular-nums">
        {big}
      </span>
      <span className="text-[1rem] leading-tight font-bold">{small}</span>
    </div>
  );
}
