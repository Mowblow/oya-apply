"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { QualifyFields } from "@/components/QualifyFields";
import { TimezoneSelect } from "@/components/TimezoneSelect";
import { field, h2, primaryButton, quietButton } from "@/components/ui/styles";
import { api } from "@/lib/client-api";
import { qualifyValuesFrom } from "@/lib/profile-fields";
import { applyTheme, storedTheme, subscribeTheme, type ThemePref } from "@/lib/theme";
import type { ProfileRow } from "@/lib/types";

const THEMES: { id: ThemePref; label: string }[] = [
  { id: "system", label: "System" },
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
  // This device's choice wins; the profile copy is only a fallback for a device that never chose.
  const theme = useSyncExternalStore(subscribeTheme, () => storedTheme() ?? profile.theme ?? "system", () => profile.theme ?? "system");
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function pickTheme(t: ThemePref) {
    applyTheme(t); // instant, and kept on this device whatever happens to the save below
    const res = await api("/api/profile", { method: "PATCH", body: { theme: t } });
    if (res.error) setMsg("Appearance changed on this device, but we couldn’t save it to your account.");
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
      {/* Fields: one column on phones, two from 1024px. */}
      <section className="grid gap-3 rounded-card bg-surface p-4 lg:grid-cols-2 lg:gap-x-4">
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

      <section className="grid gap-3 rounded-card bg-surface p-4 lg:grid-cols-2 lg:gap-x-4">
        <div className="lg:col-span-2">
          <h2 className={h2}>Help us check if you qualify</h2>
          <p className="mt-1 leading-normal text-muted">Anything you leave empty shows as “Not sure”.</p>
        </div>
        <QualifyFields values={qualify} onChange={setQualify} />
      </section>

      <div className="grid gap-3 lg:grid-cols-2">
      <section className="flex flex-col gap-3 rounded-card bg-surface p-4">
        <h2 className={h2}>Appearance</h2>
        <div role="radiogroup" aria-label="Appearance" className="grid grid-cols-3 gap-1 rounded-xl bg-bg p-1">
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
      </div>

      {msg && (
        <p role="status" className="rounded-xl bg-surface p-3 font-bold">
          {msg}
        </p>
      )}

      <div className="mt-auto flex flex-col gap-2 pt-6 lg:grid lg:grid-cols-2 lg:gap-3">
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
