"use client";

import { useState } from "react";
import { FeaturedOpportunity, OpportunityGroup } from "@/components/OpportunityList";
import type { Category, OpportunityRow } from "@/lib/types";

const filters: { value: Category | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "scholarship", label: "Scholarships" },
  { value: "internship", label: "Internships" },
  { value: "job", label: "Jobs" },
  { value: "grant", label: "Grants" },
  { value: "event", label: "Events" },
];

const WEEK = 7 * 24 * 3600 * 1000;

function group(list: OpportunityRow[], now: number) {
  const week: OpportunityRow[] = [];
  const later: OpportunityRow[] = [];
  const closed: OpportunityRow[] = [];
  for (const o of list) {
    if (o.status === "reading") {
      later.unshift(o);
      continue;
    }
    const t = o.deadline_at ? new Date(o.deadline_at).getTime() : null;
    if (o.status === "closed" || (t !== null && t <= now)) closed.push(o);
    else if (t !== null && t - now <= WEEK) week.push(o);
    else later.push(o);
  }
  // Posts still being read go first in Later; then soonest deadline first.
  const byDeadline = (a: OpportunityRow, b: OpportunityRow) =>
    Number(b.status === "reading") - Number(a.status === "reading") ||
    (a.deadline_at ?? "9999").localeCompare(b.deadline_at ?? "9999");
  return { week: week.sort(byDeadline), later: later.sort(byDeadline), closed: closed.sort(byDeadline).reverse() };
}

/** The open opportunity with the soonest deadline (whatever the filter): shown big at the top. */
function soonest(list: OpportunityRow[], now: number) {
  return list
    .filter((o) => o.status === "saved" && o.deadline_at && new Date(o.deadline_at).getTime() > now)
    .sort((a, b) => a.deadline_at!.localeCompare(b.deadline_at!))[0];
}

export function TrackerList({ opportunities, timezone }: { opportunities: OpportunityRow[]; timezone: string }) {
  const [type, setType] = useState<Category | "all">("all");
  const [now] = useState(() => Date.now());
  const featured = soonest(opportunities, now);
  const rest = opportunities.filter((o) => o !== featured);
  const shown = type === "all" ? rest : rest.filter((o) => o.category === type);
  const g = group(shown, now);

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      {featured && <FeaturedOpportunity o={featured} timezone={timezone} />}

      {/* Phones: one swipeable row of chips, edge to edge. Wider screens: they wrap. */}
      <div
        role="group"
        aria-label="Filter by type"
        className="bleed-page flex gap-2 overflow-x-auto px-page py-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
      >
        {filters.map((f) => {
          const on = type === f.value;
          return (
            <button
              key={f.value}
              type="button"
              aria-pressed={on}
              onClick={() => setType(f.value)}
              className={`min-h-11 shrink-0 rounded-full border-[1.5px] px-4 text-base font-bold whitespace-nowrap ${
                on ? "border-ink bg-ink text-bg" : "border-line bg-bg text-ink hover:bg-surface"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <OpportunityGroup title="This week" items={g.week} timezone={timezone} />
      <OpportunityGroup title="Later" items={g.later} timezone={timezone} />
      <OpportunityGroup title="Closed" items={g.closed} timezone={timezone} />
      {!shown.length && (
        <p className="rounded-card bg-surface p-4 text-muted">
          {opportunities.length ? "Nothing of this type yet." : "Nothing saved yet."}
        </p>
      )}
    </div>
  );
}
