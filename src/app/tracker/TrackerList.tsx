"use client";

import { useState } from "react";
import { OpportunityGroup } from "@/components/OpportunityList";
import type { Opportunity, OpportunityType } from "@/lib/sample-data";

const filters: { value: OpportunityType | "All"; label: string }[] = [
  { value: "All", label: "All" },
  { value: "Scholarship", label: "Scholarships" },
  { value: "Internship", label: "Internships" },
  { value: "Job", label: "Jobs" },
  { value: "Grant", label: "Grants" },
];

export function TrackerList({ opportunities }: { opportunities: Opportunity[] }) {
  const [type, setType] = useState<OpportunityType | "All">("All");
  const shown = type === "All" ? opportunities : opportunities.filter((o) => o.type === type);

  return (
    <>
      <div
        role="group"
        aria-label="Filter by type"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]"
      >
        {filters.map((f) => {
          const on = type === f.value;
          return (
            <button
              key={f.value}
              type="button"
              aria-pressed={on}
              onClick={() => setType(f.value)}
              className={`h-11 shrink-0 rounded-full border-[1.5px] px-4 text-[15px] font-bold whitespace-nowrap ${
                on ? "border-ink bg-ink text-white" : "border-line bg-bg text-ink hover:bg-surface"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-6 pt-2">
        <OpportunityGroup title="This week" items={shown.filter((o) => o.when === "week")} />
        <OpportunityGroup title="Later" items={shown.filter((o) => o.when === "later")} />
        {!shown.length && (
          <p className="rounded-card bg-surface p-4 text-muted">Nothing saved here yet.</p>
        )}
      </div>
    </>
  );
}
