"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { EligibilityList, OverallResult } from "@/components/opportunity/Eligibility";
import { FullPost } from "@/components/opportunity/FullPost";
import { NeedsChecklist } from "@/components/opportunity/NeedsChecklist";
import { ExternalIcon } from "@/components/ui/icons";
import { Swoosh } from "@/components/ui/Swoosh";
import { h2, primaryButton, quietButton } from "@/components/ui/styles";
import { api } from "@/lib/client-api";
import { timeLeft } from "@/lib/dates";
import { overallFrom, type NeedItem, type OpportunityRow } from "@/lib/types";

export function DetailView({
  opp,
  closing,
  nextReminder,
  hasNextReminder,
}: {
  opp: OpportunityRow;
  closing: string | null;
  nextReminder: string;
  hasNextReminder: boolean;
}) {
  const router = useRouter();
  const [applied, setApplied] = useState(opp.status === "applied");
  const [needs, setNeeds] = useState<NeedItem[]>(opp.what_you_need ?? []);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [now] = useState(() => Date.now());
  const left = timeLeft(opp.deadline_at);
  const overall = opp.eligibility_overall ?? overallFrom(opp.eligibility ?? []);

  async function toggleApplied() {
    const next = !applied;
    setBusy(true);
    setNote(null);
    const res = await api(`/api/opportunities/${opp.id}`, { method: "PATCH", body: { status: next ? "applied" : "saved" } });
    setBusy(false);
    if (res.error) return setNote(res.error);
    setApplied(next);
    router.refresh();
  }

  async function toggleNeed(id: string) {
    const updated = needs.map((n) => (n.id === id ? { ...n, done: !n.done } : n));
    setNeeds(updated);
    const res = await api(`/api/opportunities/${opp.id}`, { method: "PATCH", body: { whatYouNeed: updated } });
    if (res.error) {
      setNeeds(needs);
      setNote(res.error);
    }
  }

  async function sendTest() {
    setBusy(true);
    setNote(null);
    const res = await api<{ to: string }>(`/api/opportunities/${opp.id}/test-reminder`, { body: {} });
    setBusy(false);
    setNote(res.error ?? `Sent to ${res.data?.to}. It’s a preview, so the real reminder still goes out on time.`);
  }

  const closed = left?.closed || (opp.deadline_at ? new Date(opp.deadline_at).getTime() <= now : false);

  return (
    <div className="flex flex-1 flex-col">
      {/* Deadline */}
      {applied ? (
        <div role="status" className="mt-6 rounded-card bg-done-bg p-5">
          <div className="font-display text-[26px] leading-[1.15] font-extrabold">
            You <Swoosh thick>applied.</Swoosh>
          </div>
          <div className="mt-3 text-done">We’ve stopped the reminders for this one.</div>
        </div>
      ) : (
        <div className={`mt-6 flex items-center gap-4 rounded-card p-5 ${left?.urgent && !closed ? "bg-urgent" : "bg-surface"}`}>
          <span className="font-display text-6xl leading-none font-extrabold tabular-nums">
            {!left ? "?" : closed ? "0" : left.big}
          </span>
          <div>
            <div className="text-[19px] font-bold">{!left ? "no deadline yet" : closed ? "closed" : left.small}</div>
            <div className="mt-0.5">{closing ? `${closed ? "Closed" : "Closes"} ${closing}` : "Add the date so we can remind you."}</div>
          </div>
        </div>
      )}
      {opp.deadline_source_text && !applied && (
        <p className="mt-2 leading-normal text-muted">From the post: “{opp.deadline_source_text}”</p>
      )}

      <section className="mt-6">
        <h2 className={h2}>What you get</h2>
        {opp.benefits.length ? (
          <ul className="mt-1 flex flex-col gap-1 leading-normal">
            {opp.benefits.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-muted">The post doesn’t say.</p>
        )}
      </section>

      <section className="mt-4">
        <h2 className={h2}>Next reminder</h2>
        <p className="mt-1 leading-normal">{applied ? "None. This one’s done." : nextReminder}</p>
        {!applied && hasNextReminder && (
          <button type="button" onClick={sendTest} disabled={busy} className="mt-1 min-h-11 font-bold text-ink underline">
            Send me this reminder now
          </button>
        )}
      </section>

      <section className="mt-6 flex flex-col gap-3">
        <h2 className={h2}>Can you apply?</h2>
        <OverallResult overall={overall} />
        {opp.eligibility.length > 0 && <EligibilityList items={opp.eligibility} />}
      </section>

      <section className="mt-6 flex flex-col gap-1">
        <h2 className={h2}>What you need</h2>
        <NeedsChecklist items={needs} onToggle={toggleNeed} />
      </section>

      <section className="mt-6 flex flex-col gap-2">
        <h2 className={h2}>How to apply</h2>
        {opp.how_to_apply.length ? (
          <ol className="flex list-decimal flex-col gap-2 pl-6 leading-normal">
            {opp.how_to_apply.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        ) : (
          <p className="text-muted">The post doesn’t list the steps.</p>
        )}
        <FullPost text={opp.raw_input} sourceType={opp.source_type} />
      </section>

      {note && (
        <p role="status" className="mt-6 rounded-xl bg-surface p-3 leading-normal font-bold">
          {note}
        </p>
      )}

      <div className="mt-auto flex flex-col gap-2 pt-8">
        {opp.application_url && (
          <a href={opp.application_url} target="_blank" rel="noopener noreferrer" className={primaryButton}>
            Open the application <ExternalIcon />
          </a>
        )}
        <button
          type="button"
          onClick={toggleApplied}
          disabled={busy}
          className="h-14 rounded-xl border-[1.5px] border-done bg-bg text-[17px] font-bold text-done hover:bg-surface"
        >
          {applied ? "Undo: I haven’t applied yet" : "I’ve applied"}
        </button>
        {!opp.application_url && <p className={`${quietButton} h-auto`}>No application link saved.</p>}
      </div>
    </div>
  );
}
