import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackLink } from "@/components/ui/BackLink";
import { AppShell } from "@/components/AppShell";
import { h1 } from "@/components/ui/styles";
import { getSession } from "@/lib/data";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Stats", robots: { index: false } };

type Stats = {
  signups: number;
  signups_today: number;
  opportunities_saved: number;
  users_with_2_plus: number;
  reminders_sent: number;
  applied: number;
  avg_read_ms: number;
  reads_today: number;
};

// Admin only (profiles.is_admin). Everyone else gets a 404.
export default function StatsPage() {
  return (
    <AppShell>
      <BackLink href="/tracker">Tracker</BackLink>
      <h1 className={`mt-3 ${h1}`}>Stats</h1>
      <Suspense fallback={<div aria-busy="true" className="mt-6 min-h-[50dvh] rounded-card bg-surface" />}>
        <StatsContent />
      </Suspense>
    </AppShell>
  );
}

const n = (v: number) => new Intl.NumberFormat("en-NG").format(v ?? 0);

async function StatsContent() {
  const { profile } = await getSession();
  if (!profile.is_admin) notFound();
  const { data, error } = await createAdminClient().rpc("admin_stats", { tz: profile.timezone });
  if (error || !data) {
    return (
      <p role="alert" className="mt-6 rounded-card bg-surface p-4 leading-normal">
        Couldn’t load the numbers. Check migration 002 has been run in Supabase.
      </p>
    );
  }
  const s = data as Stats;
  const avg = s.avg_read_ms ? `${(s.avg_read_ms / 1000).toFixed(1)}s` : "–";
  const rows: [string, string, string?][] = [
    ["Total signups", n(s.signups)],
    ["Signups today", n(s.signups_today)],
    ["Opportunities saved", n(s.opportunities_saved)],
    ["Users with 2+ saved", n(s.users_with_2_plus)],
    ["Reminders sent", n(s.reminders_sent)],
    ["“I’ve applied” taps", n(s.applied), "Opportunities marked applied now (undos don’t count)"],
    ["Average read time", avg, "From sending the post to seeing the draft"],
    ["Reads today", n(s.reads_today)],
  ];
  return (
    <dl className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(min(100%,10rem),1fr))] gap-2 md:grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] md:gap-4">
      {rows.map(([label, value, hint]) => (
        <div key={label} className="flex flex-col rounded-card border border-line bg-card p-[clamp(1rem,2vw,1.5rem)]">
          <dt className="leading-tight font-bold text-muted">{label}</dt>
          <dd className="order-first font-display text-h1 leading-[1.1] font-extrabold tabular-nums">{value}</dd>
          {hint && <dd className="mt-1 leading-snug text-muted">{hint}</dd>}
        </div>
      ))}
    </dl>
  );
}
