"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { QualifyFields } from "@/components/QualifyFields";
import { TimezoneSelect } from "@/components/TimezoneSelect";
import { field, h2, primaryButton, quietButton } from "@/components/ui/styles";
import { api } from "@/lib/client-api";
import { qualifyValuesFrom } from "@/lib/profile-fields";
import { applyTheme, type ThemePref } from "@/lib/theme";
import type { ProfileRow } from "@/lib/types";

const THEMES: { id: ThemePref; label: string }[] = [
  { id: "system", label: "Phone setting" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

export function ProfileForm({ profile }: { profile: ProfileRow }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [first, setFirst] = useState(profile.first_name ?? "");
  const [timezone, setTimezone] = useState(profile.timezone);
  const [qualify, setQualify] = useState(qualifyValuesFrom(profile));
  const [reminders, setReminders] = useState(profile.reminders_enabled);
  const [theme, setTheme] = useState<ThemePref>(profile.theme ?? "system");
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function pickTheme(t: ThemePref) {
    setTheme(t);
    applyTheme(t); // instant on this phone; saved to the profile for other devices
    await api("/api/profile", { method: "PATCH", body: { theme: t } });
  }

  async function save() {
    setSaving(true);
    setMsg(null);
    const res = await api("/api/profile", {
      method: "PATCH",
      body: { fullName, firstName: first, timezone, remindersEnabled: reminders, theme, qualify },
    });
    setSaving(false);
    setMsg(res.error ?? "Saved.");
    if (!res.error) router.refresh();
  }

  return (
    <div className="mt-6 flex flex-1 flex-col gap-3">
      <section className="flex flex-col gap-3 rounded-card bg-surface p-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="fullName" className="font-bold">
            Full name
          </label>
          <input id="fullName" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} className={field} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="firstName" className="font-bold">
            First name
          </label>
          <input id="firstName" autoComplete="given-name" value={first} onChange={(e) => setFirst(e.target.value)} className={field} />
        </div>
        <TimezoneSelect value={timezone} onChange={setTimezone} />
      </section>

      <section className="flex flex-col gap-3 rounded-card bg-surface p-4">
        <div>
          <h2 className={h2}>Help us check if you qualify</h2>
          <p className="mt-1 leading-normal text-muted">Anything you leave empty shows as “Not sure”.</p>
        </div>
        <QualifyFields values={qualify} onChange={setQualify} />
      </section>

      <section className="flex flex-col gap-3 rounded-card bg-surface p-4">
        <h2 className={h2}>Appearance</h2>
        <div role="radiogroup" aria-label="Dark mode" className="grid grid-cols-3 gap-1 rounded-xl bg-bg p-1">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={theme === t.id}
              onClick={() => pickTheme(t.id)}
              className={`min-h-11 rounded-lg border-[1.5px] px-1 text-base font-bold ${
                theme === t.id ? "border-line bg-card text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2 rounded-card bg-surface p-4">
        <label className="flex min-h-11 items-center justify-between gap-3">
          <span>
            <span className="block font-bold">Email reminders</span>
            <span className="block break-all text-muted">To {profile.email}</span>
          </span>
          <input type="checkbox" checked={reminders} onChange={(e) => setReminders(e.target.checked)} className="size-6 shrink-0 accent-ink" />
        </label>
      </section>

      {msg && (
        <p role="status" className="rounded-xl bg-surface p-3 font-bold">
          {msg}
        </p>
      )}

      <div className="mt-auto flex flex-col gap-2 pt-6">
        <button type="button" onClick={save} disabled={saving} className={primaryButton}>
          {saving ? "Saving…" : "Save"}
        </button>
        <form action="/auth/signout" method="post">
          <button type="submit" className={quietButton}>
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
