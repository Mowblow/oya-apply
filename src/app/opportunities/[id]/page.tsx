import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackLink } from "@/components/ui/BackLink";
import { Screen } from "@/components/ui/Screen";
import { h1 } from "@/components/ui/styles";
import { getSession } from "@/lib/data";
import { closingLabel, eventLabel, reminderLabel, zoneLabel } from "@/lib/dates";
import { CATEGORY_LABEL, type OpportunityRow } from "@/lib/types";
import { DetailView } from "./DetailView";

export const metadata: Metadata = { title: "Opportunity" };

// B · Opportunity detail
export default function OpportunityPage({ params }: PageProps<"/opportunities/[id]">) {
  return (
    <Screen className="px-4 pt-3 pb-6">
      <Suspense fallback={<div aria-busy="true" className="mt-12 h-40 rounded-card bg-surface" />}>
        {params.then(({ id }) => (
          <Detail id={id} />
        ))}
      </Suspense>
    </Screen>
  );
}

async function Detail({ id }: { id: string }) {
  const { db, profile } = await getSession();
  const { data: opp } = await db.from("opportunities").select("*").eq("id", id).maybeSingle<OpportunityRow>();
  if (!opp) notFound();
  const { data: next } = await db
    .from("reminders")
    .select("send_at")
    .eq("opportunity_id", id)
    .is("sent_at", null)
    .is("cancelled_at", null)
    .order("send_at")
    .limit(1)
    .maybeSingle();

  const tz = profile.timezone;
  const nextReminder = !profile.reminders_enabled
    ? "Reminders are off. Turn them on in your profile."
    : next
      ? `${reminderLabel(next.send_at, tz)}, by email`
      : opp.deadline_at
        ? "None left before the deadline."
        : "None until you add a deadline.";

  return (
    <>
      <div className="flex items-center justify-between">
        <BackLink href={opp.status === "applied" ? "/applied" : "/tracker"}>
          {opp.status === "applied" ? "Applied" : "Tracker"}
        </BackLink>
        <Link href={`/opportunities/${id}/edit`} className="flex h-11 items-center px-2 font-bold text-ink hover:text-accent-press">
          Edit
        </Link>
      </div>
      <h1 className={`mt-4 ${h1}`}>{opp.title}</h1>
      <p className="mt-2 text-muted">
        {CATEGORY_LABEL[opp.category]}
        {opp.organisation ? `, ${opp.organisation}` : ""}
      </p>
      <DetailView
        opp={opp}
        closing={opp.deadline_at ? `${closingLabel(opp.deadline_at, tz)} (${zoneLabel(tz)})` : null}
        eventStart={opp.event_starts_at ? `${eventLabel(opp.event_starts_at, tz)} (${zoneLabel(tz)})` : null}
        nextReminder={nextReminder}
        hasNextReminder={!!next}
      />
    </>
  );
}
