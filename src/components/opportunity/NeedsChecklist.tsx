"use client";

import type { NeedItem } from "@/lib/types";

const TYPE_LABEL: Record<NeedItem["type"], string> = {
  document: "Document",
  essay: "Essay",
  form: "Form",
  reference: "Reference",
  fee: "Fee",
  interview: "Interview",
  other: "Other",
};

export function NeedsChecklist({ items, onToggle }: { items: NeedItem[]; onToggle: (id: string) => void }) {
  if (!items.length) return <p className="text-muted">The post doesn’t list anything to submit.</p>;
  const done = items.filter((n) => n.done).length;
  return (
    <>
      <p className="text-muted">
        {done} of {items.length} done
      </p>
      <ul className="mt-2 flex flex-col">
        {items.map((n) => (
          <li key={n.id} className="border-t border-line first:border-t-0">
            <label className="flex min-h-11 cursor-pointer items-start gap-3 py-3">
              <input
                type="checkbox"
                checked={n.done}
                onChange={() => onToggle(n.id)}
                className="mt-0.5 size-6 shrink-0 accent-ink"
              />
              <span className="min-w-0">
                <span className={`block leading-[1.35] font-bold ${n.done ? "text-muted line-through" : ""}`}>{n.item}</span>
                <span className="block text-muted">{TYPE_LABEL[n.type]}</span>
                {n.details && <span className="mt-1 block leading-normal">{n.details}</span>}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}
