"use client";

import { useSyncExternalStore } from "react";
import { field } from "@/components/ui/styles";
import { timezoneList } from "@/lib/profile-fields";

const noop = () => () => {};

// Timezone picker. Shows the phone's detected zone until the person picks one.
export function TimezoneSelect({ value, onChange }: { value: string | null; onChange: (tz: string) => void }) {
  const detected = useSyncExternalStore(noop, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => null);
  const zones = useSyncExternalStore(noop, timezoneList, () => null);
  const current = value ?? detected ?? "Africa/Lagos";
  const list = zones ?? [];
  const options = list.includes(current) ? list : [current, ...list];
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="timezone" className="font-bold">
        Timezone
      </label>
      <select id="timezone" value={current} onChange={(e) => onChange(e.target.value)} className={field}>
        {options.map((z) => (
          <option key={z} value={z}>
            {z.replace(/_/g, " ")}
          </option>
        ))}
      </select>
      <span className="text-muted">
        {detected && current === detected ? "Detected from your phone. " : ""}Reminders go out at 9am in this timezone.
      </span>
    </div>
  );
}
