"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  EligibilityList,
  OverallResult,
} from "@/components/opportunity/Eligibility";
import { FullPost } from "@/components/opportunity/FullPost";
import { NeedsChecklist } from "@/components/opportunity/NeedsChecklist";
import { ExternalIcon } from "@/components/ui/icons";
import { Swoosh } from "@/components/ui/Swoosh";
import { h2, primaryButton, quietButton } from "@/components/ui/styles";
import { api } from "@/lib/client-api";
import { timeLeft } from "@/lib/dates";
import { overallFrom, type NeedItem, type OpportunityRow } from "@/lib/types";

export function DetailView({
  header,
  opp,
  closing,
  eventStart,
  nextReminder,
  hasNextReminder,
}: {
  header: React.ReactNode;
  opp: OpportunityRow;
  closing: string | null;
  eventStart: string | null;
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
    const res = await api(`/api/opportunities/${opp.id}`, {
      method: "PATCH",
      body: { status: next ? "applied" : "saved" },
    });
    setBusy(false);
    if (res.error) return setNote(res.error);
    setApplied(next);
    router.refresh();
  }

  async function toggleNeed(id: string) {
    const updated = needs.map((n) =>
      n.id === id ? { ...n, done: !n.done } : n,
    );
    setNeeds(updated);
    const res = await api(`/api/opportunities/${opp.id}`, {
      method: "PATCH",
      body: { whatYouNeed: updated },
    });
    if (res.error) {
      setNeeds(needs);
      setNote(res.error);
    }
  }

  async function sendTest() {
    setBusy(true);
    setNote(null);
    const res = await api<{ to: string }>(
      `/api/opportunities/${opp.id}/test-reminder`,
      { body: {} },
    );
    setBusy(false);
    setNote(
      res.error ??
        `Sent to ${res.data?.to}. It’s a preview, so the real reminder still goes out on time.`,
    );
  }

  const closed =
    left?.closed ||
    (opp.deadline_at ? new Date(opp.deadline_at).getTime() <= now : false);
  const reading = opp.status === "reading";
  const startsIsDeadline =
    opp.category === "event" && opp.event_starts_at === opp.deadline_at;

  // Phones: one column in this order. 1024px+: two columns. The left one (title, countdown,
  // deadline, main buttons) is sticky on screens tall enough to hold it. The wrappers are
  // display:contents on phones, so the order-* classes keep the phone order.
  return (
    <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-start lg:gap-x-[clamp(2rem,4vw,4rem)]">
      <div className="contents lg:flex lg:flex-col tall:sticky tall:top-8">
        <div className="order-1">{header}</div>
        {reading && (
          <div
            role="status"
            className="order-2 mt-6 rounded-card bg-surface p-4 leading-normal"
          >
            <p className="font-bold">We’re still reading this post.</p>
            <p className="mt-1 text-muted">
              It was busy when you saved it. We’ll fill in the deadline and
              details within the hour. You can also fill them in yourself with
              Edit.
            </p>
          </div>
        )}
        {!reading && opp.needs_review && (
          <div
            role="status"
            className="order-2 mt-6 rounded-card bg-check p-4 leading-normal text-on-fill"
          >
            <p className="font-bold">
              {opp.read_error
                ? "We couldn’t read this post."
                : "We finished reading this after you saved it."}
            </p>
            <p className="mt-1">
              {opp.read_error
                ? "Add the deadline and details yourself so we can remind you."
                : "Check the deadline and details are right."}{" "}
              <Link
                href={`/opportunities/${opp.id}/edit`}
                className="font-bold text-on-fill underline"
              >
                Edit
              </Link>
            </p>
          </div>
        )}
        {/* Deadline */}
        <div className="order-3">
          {applied ? (
            <div
              role="status"
              className="mt-6 rounded-card bg-done-bg p-5 text-on-fill"
            >
              <div className="font-display text-h3 leading-[1.15] font-extrabold">
                You <Swoosh thick>applied.</Swoosh>
              </div>
              <div className="mt-3 text-on-done">
                We’ve stopped the reminders for this one.
              </div>
            </div>
          ) : (
            <div
              className={`mt-6 flex items-center gap-4 rounded-card p-5 ${left?.urgent && !closed ? "bg-urgent text-on-fill" : "bg-surface"}`}
            >
              <span className="font-display text-countdown leading-none font-extrabold tabular-nums">
                {!left ? "?" : closed ? "0" : left.big}
              </span>
              <div>
                <div className="text-h2 font-bold">
                  {!left ? "no deadline yet" : closed ? "closed" : left.small}
                </div>
                <div className="mt-0.5">
                  {closing
                    ? `${startsIsDeadline ? (closed ? "Started" : "Starts") : closed ? "Closed" : "Closes"} ${closing}`
                    : reading
                      ? "We’ll add it once we’ve read the post."
                      : "Add the date so we can remind you."}
                </div>
              </div>
            </div>
          )}
          {opp.deadline_source_text && !applied && (
            <p className="mt-2 leading-normal text-muted">
              From the post: “{opp.deadline_source_text}”
            </p>
          )}
        </div>

        {eventStart && (
          <section className="order-4 mt-6">
            <h2 className={h2}>Event starts</h2>
            <p className="mt-1 leading-normal">{eventStart}</p>
            {!startsIsDeadline && closing && (
              <p className="mt-1 leading-normal text-muted">
                Register by {closing}.
              </p>
            )}
            <a
              href={`/api/opportunities/${opp.id}/calendar`}
              download
              className="mt-1 inline-flex min-h-11 items-center font-bold text-ink underline"
            >
              Add to calendar
            </a>
          </section>
        )}

        <div className="order-last mt-auto flex flex-col gap-2 pt-8 lg:mt-0 lg:pt-6">
          {note && (
            <p
              role="status"
              className="mb-4 rounded-xl bg-surface p-3 leading-normal font-bold"
            >
              {note}
            </p>
          )}
          {opp.application_url && (
            <a
              href={opp.application_url}
              target="_blank"
              rel="noopener noreferrer"
              className={primaryButton}
            >
              Open the application <ExternalIcon />
            </a>
          )}
          {!reading && (
            <button
              type="button"
              onClick={toggleApplied}
              disabled={busy}
              className="min-h-14 rounded-xl border-[1.5px] border-done px-4 py-2 bg-bg text-lg font-bold text-done hover:bg-surface"
            >
              {applied
                ? "Undo: I haven’t applied yet"
                : opp.category === "event"
                  ? "I’ve registered"
                  : "I’ve applied"}
            </button>
          )}
          {!opp.application_url && (
            <p className={`${quietButton} h-auto`}>
              No application link saved.
            </p>
          )}
        </div>
      </div>

      <div className="contents lg:flex lg:flex-col lg:[&>:first-child]:mt-0">
        <section className="order-5 mt-6">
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

        <section className="order-6 mt-4">
          <h2 className={h2}>Next reminder</h2>
          <p className="mt-1 leading-normal">
            {applied ? "None. This one’s done." : nextReminder}
          </p>
          {!applied && hasNextReminder && (
            <button
              type="button"
              onClick={sendTest}
              disabled={busy}
              className="mt-1 min-h-11 font-bold text-ink underline"
            >
              Send me this reminder now
            </button>
          )}
        </section>

        <section className="order-7 mt-6 flex flex-col gap-3">
          <h2 className={h2}>Can you apply?</h2>
          <OverallResult overall={overall} />
          {opp.eligibility.length > 0 && (
            <EligibilityList items={opp.eligibility} />
          )}
        </section>

        <section className="order-8 mt-6 flex flex-col gap-1">
          <h2 className={h2}>What you need</h2>
          <NeedsChecklist items={needs} onToggle={toggleNeed} />
        </section>

        <section className="order-9 mt-6 flex flex-col gap-2">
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
      </div>
    </div>
  );
}
