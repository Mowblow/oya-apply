import type { Metadata } from "next";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { Screen } from "@/components/ui/Screen";
import { h1 } from "@/components/ui/styles";
import { sampleOpportunities, sampleUser } from "@/lib/sample-data";
import { TrackerList } from "./TrackerList";

export const metadata: Metadata = { title: "Tracker" };

// 3 · Tracker (home)
export default function TrackerPage() {
  const open = sampleOpportunities.filter((o) => !o.applied);
  return (
    <Screen as="div">
      <main className="flex flex-1 flex-col gap-4 px-4 pt-5 pb-6">
        <AppHeader />
        <div>
          <h1 className={h1}>Hi {sampleUser.firstName}</h1>
          <p className="mt-1 text-muted">One deadline this week. Two applied this month.</p>
        </div>
        <TrackerList opportunities={open} />
      </main>
      <BottomNav current="tracker" />
    </Screen>
  );
}
