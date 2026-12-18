"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { QualifyFields } from "@/components/QualifyFields";
import { TimezoneSelect } from "@/components/TimezoneSelect";
import { field, h2, primaryButton, quietButton } from "@/components/ui/styles";
import { api } from "@/lib/client-api";
import { qualifyValuesFrom } from "@/lib/profile-fields";
import {
  applyTheme,
  storedTheme,
  subscribeTheme,
  type ThemePref,
} from "@/lib/theme";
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
  const theme = useSyncExternalStore(
    subscribeTheme,
    () => storedTheme() ?? profile.theme ?? "system",
    () => profile.theme ?? "system",
  );
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function pickTheme(t: ThemePref) {
    applyTheme(t); // instant, and kept on this device whatever happens to the save below
    const res = await api("/api/profile", {
      method: "PATCH",
      body: { theme: t },
    });
    if (res.error)
      setMsg(
        "Appearance changed on this device, but we couldn’t save it to your account.",
      );
  }

  async function save() {
    setSaving(true);
    setMsg(null);
    const res = await api("/api/profile", {
      method: "PATCH",
      body: {
        fullName,
        firstName: first,
        timezone,
        remindersEnabled: reminders,
        theme,
        qualify,
      },
    });
    setSaving(false);
    setMsg(res.error ?? "Saved.");
    if (!res.error) router.refresh();
  }

  const box =
    "rounded-card border border-line bg-card p-[clamp(1rem,2vw,1.5rem)]";

  // Phones: one column (order-*): About you, Appearance, Email reminders, the qualify fields, then
  // Save stuck to the bottom and Sign out. 1024px+: the fields on the left and a side panel (Save,
  // Appearance, Email reminders, Sign out) that stays in view on tall screens.
  // The column wrappers are display:contents on phones so the order-* classes apply.
  return (
    <div className="mt-6 flex flex-1 flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_clamp(18rem,26vw,24rem)] lg:items-start lg:gap-x-[clamp(2rem,3.5vw,3.5rem)]">
      <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-4">
        <section
          aria-labelledby="about-h"
          className={`${box} order-1 grid gap-3 sm:grid-cols-2 sm:gap-x-4 lg:grid-cols-1 xl:grid-cols-2`}
        >
          <h2
            id="about-h"
            className={`${h2} sm:col-span-2 lg:col-span-1 xl:col-span-2`}
          >
            About you
          </h2>
          <div className="flex flex-col gap-1">
            <label htmlFor="fullName" className="font-bold">
              Full name
            </label>
            <input
              id="fullName"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={field}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="firstName" className="font-bold">
              First name
            </label>
            <input
              id="firstName"
              autoComplete="given-name"
              value={first}
              onChange={(e) => setFirst(e.target.value)}
              className={field}
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-1 xl:col-span-2">
            <TimezoneSelect value={timezone} onChange={setTimezone} />
          </div>
        </section>

        <section
          className={`${box} order-4 grid gap-3 sm:grid-cols-2 sm:gap-x-4 lg:grid-cols-1 xl:grid-cols-2`}
        >
          <div className="sm:col-span-2 lg:col-span-1 xl:col-span-2">
            <h2 className={h2}>Help us check if you qualify</h2>
            <p className="mt-1 leading-normal text-muted">
              Anything you leave empty shows as “Not sure”.
            </p>
          </div>
          <QualifyFields values={qualify} onChange={setQualify} />
        </section>
      </div>

      <div className="contents lg:flex lg:flex-col lg:gap-4 tall:sticky tall:top-8">
        {/* Save: stuck to the bottom on phones, first in the side panel on big screens. */}
        <div className="sticky bottom-0 z-10 order-5 bleed-page flex flex-col gap-2 border-t border-line bg-bg px-page pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] lg:static lg:order-none lg:mx-0 lg:rounded-card lg:border lg:bg-card lg:p-4">
          {msg && (
            <p role="status" className="rounded-xl bg-surface p-3 font-bold">
              {msg}
            </p>
          )}
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className={primaryButton}
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>

        <section className={`${box} order-2 flex flex-col gap-3`}>
          <h2 className={h2}>Appearance</h2>
          <div
            role="radiogroup"
            aria-label="Appearance"
            className="grid grid-cols-3 gap-1 rounded-xl bg-surface p-1"
          >
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={theme === t.id}
                onClick={() => pickTheme(t.id)}
                className={`min-h-11 rounded-lg border-[1.5px] px-1 text-base font-bold ${
                  theme === t.id
                    ? "border-line bg-card text-ink"
                    : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </section>

        <section className={`${box} order-3 flex flex-col gap-2`}>
          <label className="flex min-h-11 items-center justify-between gap-3">
            <span className="min-w-0">
              <span className="block font-bold">Email reminders</span>
              <span className="block break-all text-muted">
                To {profile.email}
              </span>
            </span>
            <input
              type="checkbox"
              checked={reminders}
              onChange={(e) => setReminders(e.target.checked)}
              className="size-6 shrink-0 accent-ink"
            />
          </label>
        </section>

        <form action="/auth/signout" method="post" className="order-6">
          <button type="submit" className={`${quietButton} w-full`}>
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
