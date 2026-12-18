import Link from "next/link";
import type { Opportunity } from "@/lib/sample-data";
import { DeadlineTile } from "./DeadlineTile";
import { h2 } from "./ui/styles";

export function OpportunityGroup({ title, items }: { title: string; items: Opportunity[] }) {
  if (!items.length) return null;
  return (
    <section>
      <h2 className={`${h2} mb-2`}>{title}</h2>
      <ul className="rounded-card bg-surface px-3 py-1">
        {items.map((o, i) => (
          <li key={o.id} className={i === 0 ? "" : "shadow-[0_-1px_0_var(--color-line)]"}>
            <Link
              href={`/opportunities/${o.id}`}
              className="flex items-center gap-3 py-3 text-ink no-underline hover:text-accent-press"
            >
              <DeadlineTile opp={o} />
              <div className="min-w-0">
                <div className="leading-[1.3] font-bold">{o.name}</div>
                <div className="mt-0.5 text-sm text-muted">
                  {o.type}, {o.closesLabel}
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
