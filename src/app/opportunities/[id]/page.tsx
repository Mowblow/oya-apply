import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackLink } from "@/components/ui/BackLink";
import { AppShell } from "@/components/AppShell";
import { getSession } from "@/lib/data";
import {
  closingLabel,
  eventLabel,
  reminderLabel,
  zoneLabel,
} from "@/lib/dates";
import { CATEGORY_LABEL, type OpportunityRow } from "@/lib/types";
import { DetailView } from "./DetailView";

export const metadata: Metadata = { title: "Opportunity" };

// B · Opportunity detail
export default function OpportunityPage({
  params,
}: PageProps<"/opportunities/[id]">) {
  return (
    <AppShell>
      <Suspense
        fallback={
          <div
            aria-busy="true"
            className="mt-12 min-h-[30dvh] rounded-card bg-surface"
          />
        }
      >
        {params.then(({ id }) => (
          <Detail id={id} />
        ))}
      </Suspense>
    </AppShell>
  );
}

async function Detail({ id }: { id: string }) {
  const { db, profile } = await getSession();
  const { data: opp } = await db
    .from("opportunities")
    .select("*")
    .eq("id", id)
    .maybeSingle<OpportunityRow>();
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

  const header = (
    <header>
      <div className="flex items-center justify-between">
        <BackLink href={opp.status === "applied" ? "/applied" : "/tracker"}>
          {opp.status === "applied" ? "Applied" : "Tracker"}
        </BackLink>
        <Link
          href={`/opportunities/${id}/edit`}
          className="flex min-h-11 items-center px-2 font-bold text-ink hover:text-accent-press"
        >
          Edit
        </Link>
      </div>
      <p className="mt-3 font-bold text-muted">
        {CATEGORY_LABEL[opp.category]}
        {opp.organisation ? `, ${opp.organisation}` : ""}
      </p>
      <h1 className="mt-1 font-display text-h3 leading-[1.15] font-extrabold tracking-[-0.3px] text-balance break-words">
        {opp.title}
      </h1>
    </header>
  );
  return (
    <DetailView
      header={header}
      opp={opp}
      closing={
        opp.deadline_at
          ? `${closingLabel(opp.deadline_at, tz)} (${zoneLabel(tz)})`
          : null
      }
      eventStart={
        opp.event_starts_at
          ? `${eventLabel(opp.event_starts_at, tz)} (${zoneLabel(tz)})`
          : null
      }
      nextReminder={nextReminder}
      hasNextReminder={!!next}
    />
  );
}
