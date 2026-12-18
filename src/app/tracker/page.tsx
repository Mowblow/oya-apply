import type { Metadata } from "next";
import { Suspense } from "react";
import { DateTime } from "luxon";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { ListSkeleton } from "@/components/TabScreenSkeleton";
import { Screen } from "@/components/ui/Screen";
import { h1 } from "@/components/ui/styles";
import { listOpportunities } from "@/lib/data";
import { greetName } from "@/lib/types";
import { TrackerList } from "./TrackerList";

export const metadata: Metadata = { title: "Tracker" };

// 3 · Tracker (home)
export default function TrackerPage() {
  return (
    <Screen as="div">
      <main className="flex flex-1 flex-col gap-4 px-4 pt-5 pb-28">
        <Suspense
          fallback={
            <>
              <AppHeader />
              <ListSkeleton />
            </>
          }
        >
          <TrackerContent />
        </Suspense>
      </main>
      <BottomNav current="tracker" />
    </Screen>
  );
}

async function TrackerContent() {
  const { profile, opportunities } = await listOpportunities(["reading", "saved", "closed", "applied"]);
  const now = DateTime.now();
  const weekEnd = now.plus({ days: 7 });
  const open = opportunities.filter((o) => o.status !== "applied");
  const thisWeek = open.filter((o) => o.status === "saved" && o.deadline_at && DateTime.fromISO(o.deadline_at) > now && DateTime.fromISO(o.deadline_at) <= weekEnd).length;
  const monthStart = now.setZone(profile.timezone).startOf("month");
  const appliedThisMonth = opportunities.filter((o) => o.applied_at && DateTime.fromISO(o.applied_at) >= monthStart).length;

  const deadlines = thisWeek === 0 ? "No deadlines" : thisWeek === 1 ? "One deadline" : `${thisWeek} deadlines`;
  const applied = appliedThisMonth === 0 ? "None applied" : `${appliedThisMonth} applied`;
  const summary = open.length || appliedThisMonth
    ? `${deadlines} this week. ${applied} this month.`
    : "Nothing saved yet. Tap + to add your first opportunity.";

  return (
    <>
      <AppHeader initial={greetName(profile).charAt(0).toUpperCase()} theme={profile.theme} />
      <div>
        <h1 className={h1}>Hi {greetName(profile)}</h1>
        <p className="mt-1 text-muted">{summary}</p>
      </div>
      <TrackerList opportunities={open} timezone={profile.timezone} />
    </>
  );
}
