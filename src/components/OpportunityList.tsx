import Link from "next/link";
import { shortDate } from "@/lib/dates";
import { CATEGORY_LABEL, type OpportunityRow } from "@/lib/types";
import { DeadlineTile } from "./DeadlineTile";
import { h2 } from "./ui/styles";

function meta(o: OpportunityRow, zone: string) {
  const type = CATEGORY_LABEL[o.category];
  if (o.status === "reading") return "Still reading this post…";
  if (o.status === "applied") return `${type}, applied${o.applied_at ? " " + shortDate(o.applied_at, zone) : ""}`;
  if (!o.deadline_at) return `${type}, no deadline found yet`;
  const closed = new Date(o.deadline_at) <= new Date();
  // An event with no registration deadline uses its start time as the deadline.
  if (o.category === "event" && o.event_starts_at === o.deadline_at)
    return `${type}, ${closed ? "started" : "starts"} ${shortDate(o.deadline_at, zone)}`;
  return `${type}${o.needs_review ? ", check details" : ""}, ${closed ? "closed" : "closes"} ${shortDate(o.deadline_at, zone)}`;
}

export function OpportunityGroup({ title, items, timezone }: { title: string; items: OpportunityRow[]; timezone: string }) {
  if (!items.length) return null;
  return (
    <section>
      <h2 className={`${h2} mb-2`}>{title}</h2>
      {/* Phones: one grouped list. 768px+: cards, 2 columns (3 from 1280px). */}
      <ul className="rounded-card bg-surface px-3 py-1 md:grid md:grid-cols-2 md:gap-3 md:bg-transparent md:p-0 xl:grid-cols-3">
        {items.map((o) => (
          <li key={o.id} className="border-t border-line first:border-t-0 md:flex md:rounded-card md:border-t-0 md:bg-surface md:px-3">
            <Link
              href={`/opportunities/${o.id}`}
              className="flex w-full items-center gap-3 py-3 text-ink no-underline hover:text-accent-press"
            >
              <DeadlineTile deadlineAt={o.deadline_at} applied={o.status === "applied"} reading={o.status === "reading"} />
              <div className="min-w-0">
                <div className="leading-[1.3] font-bold">{o.title}</div>
                <div className="mt-0.5 text-muted">{meta(o, timezone)}</div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
