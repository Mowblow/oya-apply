import type { Metadata } from "next";
import { Suspense } from "react";
import { AppHeader } from "@/components/AppHeader";
import { AppShell } from "@/components/AppShell";
import { OpportunityGroup } from "@/components/OpportunityList";
import { ListSkeleton } from "@/components/TabScreenSkeleton";
import { h1 } from "@/components/ui/styles";
import { listOpportunities } from "@/lib/data";
import { greetName } from "@/lib/types";

export const metadata: Metadata = { title: "Applied" };

export default function AppliedPage() {
  return (
    <AppShell current="applied" bottomNav className="gap-4">
        <Suspense
          fallback={
            <>
              <AppHeader />
              <ListSkeleton />
            </>
          }
        >
          <AppliedContent />
        </Suspense>
    </AppShell>
  );
}

async function AppliedContent() {
  const { profile, opportunities } = await listOpportunities(["applied"]);
  const sorted = [...opportunities].sort((a, b) => (b.applied_at ?? "").localeCompare(a.applied_at ?? ""));
  return (
    <>
      <AppHeader initial={greetName(profile).charAt(0).toUpperCase()} theme={profile.theme} />
      <div>
        <h1 className={h1}>Applied</h1>
        <p className="mt-1 text-muted">
          {sorted.length ? "No more reminders for these." : "When you apply for something, mark it here and the reminders stop."}
        </p>
      </div>
      <div className="pt-2">
        <OpportunityGroup title="Applied" items={sorted} timezone={profile.timezone} />
      </div>
    </>
  );
}
