"use client";

import { field } from "@/components/ui/styles";
import { QUALIFY_FIELDS, type QualifyValues } from "@/lib/profile-fields";

export function QualifyFields({ values, onChange }: { values: QualifyValues; onChange: (v: QualifyValues) => void }) {
  return (
    <>
      {QUALIFY_FIELDS.map((f) => (
        <div key={f.key} className="flex flex-col gap-1">
          <label htmlFor={f.key} className="font-bold">
            {f.label}
          </label>
          <input
            id={f.key}
            value={values[f.key]}
            onChange={(e) => onChange({ ...values, [f.key]: e.target.value })}
            inputMode={"mode" in f ? f.mode : undefined}
            autoComplete="off"
            aria-describedby={`${f.key}-hint`}
            className={field}
          />
          <span id={`${f.key}-hint`} className="text-muted">
            {f.hint}
          </span>
        </div>
      ))}
    </>
  );
}
