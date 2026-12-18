"use client";

import { useId } from "react";

// Edit a list of short texts: one textarea per item, remove, add.
export function StringListEditor({
  label,
  items,
  addLabel,
  onChange,
}: {
  label: string;
  items: string[];
  addLabel: string;
  onChange: (v: string[]) => void;
}) {
  const base = useId();
  return (
    <div className="flex flex-col gap-3">
      {items.map((v, i) => (
        <div key={i} className="flex flex-col gap-1">
          <label htmlFor={`${base}-${i}`} className="font-bold">
            {label} {i + 1}
          </label>
          <textarea
            id={`${base}-${i}`}
            value={v}
            rows={2}
            onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))}
            className="rounded-xl border-[1.5px] border-line bg-card p-3 text-base leading-normal"
          />
          <button
            type="button"
            onClick={() => onChange(items.filter((_, j) => j !== i))}
            className="min-h-11 self-start px-1 font-bold text-ink underline"
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, ""])}
        className="min-h-11 rounded-xl border-[1.5px] border-line bg-card px-4 font-bold text-ink hover:bg-surface"
      >
        {addLabel}
      </button>
    </div>
  );
}
