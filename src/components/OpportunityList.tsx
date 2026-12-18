import Link from "next/link";
import { closingLabel, shortDate, timeLeft, zoneLabel } from "@/lib/dates";
import { CATEGORY_LABEL, type OpportunityRow } from "@/lib/types";
import { DeadlineTile } from "./DeadlineTile";
import { EligibilityPill, NeedsProgress } from "./opportunity/Status";
import { ChevronRight } from "./ui/icons";
import { h2 } from "./ui/styles";

function meta(o: OpportunityRow, zone: string) {
  const type = CATEGORY_LABEL[o.category];
  if (o.status === "reading") return "Still reading this post…";
  if (o.status === "applied")
    return `${type}, applied${o.applied_at ? " " + shortDate(o.applied_at, zone) : ""}`;
  if (!o.deadline_at) return `${type}, no deadline found yet`;
  const closed = new Date(o.deadline_at) <= new Date();
  // An event with no registration deadline uses its start time as the deadline.
  if (o.category === "event" && o.event_starts_at === o.deadline_at)
    return `${type}, ${closed ? "started" : "starts"} ${shortDate(o.deadline_at, zone)}`;
  return `${type}${o.needs_review ? ", check details" : ""}, ${closed ? "closed" : "closes"} ${shortDate(o.deadline_at, zone)}`;
}

/**
 * One opportunity per row. Phones: tile, name and one line of detail. 1024px+: the same row
 * spreads into columns (name, organisation, eligibility, checklist progress) so a long list
 * scans like a table.
 */
function Row({ o, timezone }: { o: OpportunityRow; timezone: string }) {
  const live = o.status === "saved";
  return (
    <li className="border-t border-line first:border-t-0">
      <Link
        href={`/opportunities/${o.id}`}
        className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-xl px-2 py-3 text-ink no-underline hover:bg-surface lg:grid-cols-[auto_minmax(0,1fr)_minmax(9rem,0.45fr)_minmax(7rem,0.3fr)_auto] lg:gap-x-5"
      >
        <DeadlineTile
          deadlineAt={o.deadline_at}
          applied={o.status === "applied"}
          reading={o.status === "reading"}
        />
        <span className="min-w-0">
          <span className="block leading-[1.3] font-bold break-words group-hover:text-accent-press">
            {o.title}
          </span>
          <span className="mt-0.5 block text-muted">
            {meta(o, timezone)}
            {o.organisation && (
              <span className="hidden lg:inline"> · {o.organisation}</span>
            )}
          </span>
        </span>
        <span className="hidden lg:block">
          {live && (
            <EligibilityPill
              overall={o.eligibility_overall}
              eligibility={o.eligibility}
              quiet
            />
          )}
        </span>
        <span className="hidden text-muted lg:block">
          {live && <NeedsProgress items={o.what_you_need} />}
        </span>
        <ChevronRight className="text-muted" />
      </Link>
    </li>
  );
}

export function OpportunityGroup({
  title,
  items,
  timezone,
  children,
}: {
  title: string;
  items: OpportunityRow[];
  timezone: string;
  children?: React.ReactNode;
}) {
  if (!items.length && !children) return null;
  return (
    <section aria-label={title} className="flex flex-col gap-3">
      <h2 className={h2}>{title}</h2>
      {children}
      {items.length > 0 && (
        <ul className="rounded-card bg-card px-2 py-1 border border-line">
          {items.map((o) => (
            <Row key={o.id} o={o} timezone={timezone} />
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * The opportunity closing soonest, made big: the first thing the eye lands on.
 * Orange only when 3 days or less are left (the design rule), otherwise a calm surface.
 */
export function FeaturedOpportunity({
  o,
  timezone,
}: {
  o: OpportunityRow;
  timezone: string;
}) {
  const left = timeLeft(o.deadline_at);
  const urgent = !!left?.urgent;
  const isStart = o.category === "event" && o.event_starts_at === o.deadline_at;
  return (
    <Link
      href={`/opportunities/${o.id}`}
      className={`group grid grid-cols-1 items-center gap-x-4 gap-y-3 rounded-card p-4 no-underline sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-x-6 sm:gap-y-4 sm:p-6 lg:grid-cols-[auto_minmax(0,1fr)_auto] ${
        urgent ? "bg-urgent text-on-fill" : "bg-surface text-ink"
      }`}
    >
      {/* Phones: "1 day left" on one line above the name, so the name gets the full width. */}
      <span className="flex items-baseline gap-2 leading-none sm:flex-col sm:items-center sm:gap-0">
        <span className="font-display text-countdown font-extrabold tabular-nums">
          {left?.big ?? "?"}
        </span>
        <span className="text-lg font-bold sm:mt-1">
          {left?.small ?? "add date"}
        </span>
      </span>
      <span className="min-w-0">
        <span className="block">
          {CATEGORY_LABEL[o.category]}
          {o.organisation ? `, ${o.organisation}` : ""}
        </span>
        <span className="mt-1 block font-display text-title leading-[1.15] font-extrabold">
          {o.title}
        </span>
        {o.deadline_at && (
          <span className="mt-2 block font-bold">
            {isStart ? "Starts" : "Closes"}{" "}
            {closingLabel(o.deadline_at, timezone)} ({zoneLabel(timezone)})
          </span>
        )}
      </span>
      <span className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:col-span-2 lg:col-span-1 lg:flex-col lg:items-end">
        <EligibilityPill
          overall={o.eligibility_overall}
          eligibility={o.eligibility}
        />
        <NeedsProgress items={o.what_you_need} className="lg:items-end" />
      </span>
    </Link>
  );
}
