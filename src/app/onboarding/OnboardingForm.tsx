"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { QualifyFields } from "@/components/QualifyFields";
import { TimezoneSelect } from "@/components/TimezoneSelect";
import { field, h2, outlineButton, primaryButton } from "@/components/ui/styles";
import { api } from "@/lib/client-api";
import { qualifyValuesFrom } from "@/lib/profile-fields";
import type { ProfileRow } from "@/lib/types";

export function OnboardingForm({ profile }: { profile: ProfileRow }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [first, setFirst] = useState(profile.first_name ?? "");
  const [timezone, setTimezone] = useState<string | null>(null);
  const [qualify, setQualify] = useState(qualifyValuesFrom(profile));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(skipOptional: boolean) {
    if (!fullName.trim() || !first.trim()) {
      setError("Add your full name and first name to continue.");
      return;
    }
    setBusy(true);
    setError(null);
    const tz = timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? profile.timezone;
    const res = await api("/api/onboarding", {
      body: { fullName, firstName: first, timezone: tz, ...(skipOptional ? {} : { qualify }) },
    });
    if (res.error) {
      setBusy(false);
      return setError(res.error);
    }
    router.push("/setup-email");
    router.refresh();
  }

  return (
    <form
      className="mt-6 flex flex-1 flex-col gap-3 lg:mt-0"
      onSubmit={(e) => {
        e.preventDefault();
        submit(false);
      }}
    >
      <section className="flex flex-col gap-3 rounded-card bg-surface p-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="fullName" className="font-bold">
            Full name
          </label>
          <input
            id="fullName"
            required
            autoComplete="name"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (!first || first === fullName.trim().split(/\s+/)[0]) setFirst(e.target.value.trim().split(/\s+/)[0] ?? "");
            }}
            className={field}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="firstName" className="font-bold">
            First name
          </label>
          <input
            id="firstName"
            required
            autoComplete="given-name"
            value={first}
            onChange={(e) => setFirst(e.target.value)}
            aria-describedby="firstName-hint"
            className={field}
          />
          <span id="firstName-hint" className="text-muted">
            What we call you in reminders.
          </span>
        </div>
        <TimezoneSelect value={timezone ?? (profile.timezone !== "Africa/Lagos" ? profile.timezone : null)} onChange={setTimezone} />
      </section>

      <section className="flex flex-col gap-3 rounded-card bg-surface p-4">
        <div>
          <h2 className={h2}>Help us check if you qualify</h2>
          <p className="mt-1 leading-normal text-muted">Optional. We compare these with each opportunity’s rules.</p>
        </div>
        <QualifyFields values={qualify} onChange={setQualify} />
      </section>

      {error && (
        <p role="alert" className="rounded-xl bg-surface p-3 font-bold">
          {error}
        </p>
      )}

      <div className="mt-auto flex flex-col gap-2 pt-6">
        <button type="submit" disabled={busy} className={primaryButton}>
          {busy ? "Saving…" : "Save and continue"}
        </button>
        <button type="button" onClick={() => submit(true)} disabled={busy} className={outlineButton}>
          Skip the optional part
        </button>
      </div>
    </form>
  );
}
