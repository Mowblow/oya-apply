"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { field, primaryButton, quietButton } from "@/components/ui/styles";
import { api } from "@/lib/client-api";
import type { ProfileRow } from "@/lib/types";

const FIELDS = [
  { key: "fullName", label: "Full name", auto: "name" },
  { key: "nationality", label: "Nationality", hint: "e.g. Nigerian" },
  { key: "educationLevel", label: "Education level", hint: "e.g. Undergraduate, Postgraduate" },
  { key: "institution", label: "School", hint: "e.g. University of Lagos" },
  { key: "course", label: "Course", hint: "e.g. Computer Science" },
  { key: "level", label: "Level or year", hint: "e.g. 400 level" },
  { key: "cgpa", label: "CGPA", hint: "e.g. 4.2 (out of 5)", mode: "decimal" },
  { key: "graduationYear", label: "Graduation year", hint: "e.g. 2027", mode: "numeric" },
] as const;

type Values = Record<(typeof FIELDS)[number]["key"], string>;

export function ProfileForm({ profile }: { profile: ProfileRow }) {
  const router = useRouter();
  const [v, setV] = useState<Values>({
    fullName: profile.full_name ?? "",
    nationality: profile.nationality ?? "",
    educationLevel: profile.education_level ?? "",
    institution: profile.institution ?? "",
    course: profile.course ?? "",
    level: profile.level ?? "",
    cgpa: profile.cgpa?.toString() ?? "",
    graduationYear: profile.graduation_year?.toString() ?? "",
  });
  const [reminders, setReminders] = useState(profile.reminders_enabled);
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    setMsg(null);
    const res = await api("/api/profile", { method: "PATCH", body: { ...v, remindersEnabled: reminders } });
    setSaving(false);
    setMsg(res.error ?? "Saved.");
    if (!res.error) router.refresh();
  }

  return (
    <div className="mt-6 flex flex-1 flex-col gap-3">
      <section className="flex flex-col gap-2 rounded-card bg-surface p-4">
        {FIELDS.map((f) => (
          <div key={f.key} className="flex flex-col gap-1">
            <label htmlFor={f.key} className="font-bold">
              {f.label}
            </label>
            <input
              id={f.key}
              value={v[f.key]}
              onChange={(e) => setV({ ...v, [f.key]: e.target.value })}
              inputMode={"mode" in f ? f.mode : undefined}
              autoComplete={"auto" in f ? f.auto : "off"}
              aria-describedby={"hint" in f ? `${f.key}-hint` : undefined}
              className={field}
            />
            {"hint" in f && (
              <span id={`${f.key}-hint`} className="text-muted">
                {f.hint}
              </span>
            )}
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-2 rounded-card bg-surface p-4">
        <label className="flex min-h-11 items-center justify-between gap-3">
          <span>
            <span className="block font-bold">Email reminders</span>
            <span className="block text-muted">To {profile.email}</span>
          </span>
          <input
            type="checkbox"
            checked={reminders}
            onChange={(e) => setReminders(e.target.checked)}
            className="size-6 shrink-0 accent-ink"
          />
        </label>
        <p className="text-muted">Times use {profile.timezone.replace(/_/g, " ")}.</p>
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
