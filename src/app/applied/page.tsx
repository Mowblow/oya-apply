import type { Metadata } from "next";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { OpportunityGroup } from "@/components/OpportunityList";
import { Screen } from "@/components/ui/Screen";
import { h1 } from "@/components/ui/styles";
import { sampleOpportunities } from "@/lib/sample-data";

export const metadata: Metadata = { title: "Applied" };

// Applied list (the design's bottom-nav "Applied" tab), same look as the tracker.
export default function AppliedPage() {
  const applied = sampleOpportunities.filter((o) => o.applied);
  return (
    <Screen as="div">
      <main className="flex flex-1 flex-col gap-4 px-4 pt-5 pb-6">
        <AppHeader />
        <div>
          <h1 className={h1}>Applied</h1>
          <p className="mt-1 text-muted">No more reminders for these.</p>
        </div>
        <div className="pt-2">
          <OpportunityGroup title="This month" items={applied} />
        </div>
      </main>
      <BottomNav current="applied" />
    </Screen>
  );
}
