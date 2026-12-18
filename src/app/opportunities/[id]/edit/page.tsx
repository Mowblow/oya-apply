import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OpportunityForm } from "@/components/opportunity/OpportunityForm";
import { AppShell } from "@/components/AppShell";
import { BackLink } from "@/components/ui/BackLink";
import { h1 } from "@/components/ui/styles";
import { getSession } from "@/lib/data";
import { splitDeadline, splitEvent } from "@/lib/dates";
import { overallFrom, type OpportunityDraft, type OpportunityRow } from "@/lib/types";

export const metadata: Metadata = { title: "Edit" };

export default function EditPage({ params }: PageProps<"/opportunities/[id]/edit">) {
  return (
    <AppShell padded={false} className="bg-surface">
      <Suspense fallback={<div aria-busy="true" className="min-h-[30dvh] bg-bg" />}>
        {params.then(({ id }) => (
          <Edit id={id} />
        ))}
      </Suspense>
    </AppShell>
  );
}

async function Edit({ id }: { id: string }) {
  const { db, profile } = await getSession();
  const { data: o } = await db.from("opportunities").select("*").eq("id", id).maybeSingle<OpportunityRow>();
  if (!o) notFound();
  const { date, time } = splitDeadline(o.deadline_at, profile.timezone);
  const ev = splitEvent(o.event_starts_at, profile.timezone);
  const draft: OpportunityDraft = {
    title: o.title,
    category: o.category,
    organisation: o.organisation ?? "",
    deadlineDate: date,
    deadlineTime: time,
    deadlineTimezone: profile.timezone,
    deadlineAt: o.deadline_at,
    deadlineSourceText: o.deadline_source_text ?? "",
    deadlineConfidence: o.deadline_confidence,
    deadlineReason: "",
    opensAt: o.opens_at,
    otherDates: o.other_dates ?? [],
    benefits: o.benefits ?? [],
    eligibility: o.eligibility ?? [],
    eligibilityOverall: o.eligibility_overall ?? overallFrom(o.eligibility ?? []),
    whatYouNeed: o.what_you_need ?? [],
    howToApply: o.how_to_apply ?? [],
    applicationUrl: o.application_url ?? "",
    sourceType: o.source_type,
    rawInput: o.raw_input ?? "",
    missing: [],
    eventDate: ev.date,
    eventTime: ev.time,
  };
  return (
    <OpportunityForm
      initial={draft}
      mode="edit"
      id={id}
      header={
        <>
          <BackLink href={`/opportunities/${id}`}>Back</BackLink>
          <h1 className={`mt-3 ${h1}`}>Edit</h1>
        </>
      }
    />
  );
}
