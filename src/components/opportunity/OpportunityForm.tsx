"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { DateTime } from "luxon";
import { api, DRAFT_KEY } from "@/lib/client-api";
import { timeLeft, zoneLabel } from "@/lib/dates";
import {
  CATEGORIES,
  CATEGORY_LABEL,
  OVERALL_LABEL,
  overallFrom,
  type EligibilityItem,
  type NeedItem,
  type OpportunityDraft,
} from "@/lib/types";
import {
  card,
  field,
  guessed,
  h2,
  primaryButton,
  quietButton,
} from "@/components/ui/styles";
import { EligibilityList, OverallResult } from "./Eligibility";
import { FullPost } from "./FullPost";
import { NeedsChecklist } from "./NeedsChecklist";
import { StringListEditor } from "./StringListEditor";

const smallButton =
  "min-h-11 rounded-xl border-[1.5px] border-line bg-card px-4 py-1 font-bold text-ink hover:bg-surface disabled:opacity-60";

function localDeadlineIso(d: OpportunityDraft) {
  if (!d.deadlineDate) return null;
  const dt = DateTime.fromISO(
    `${d.deadlineDate}T${d.deadlineTime || "23:59"}`,
    { zone: d.deadlineTimezone },
  );
  return dt.isValid ? dt.toUTC().toISO() : null;
}

function prettyDeadline(d: OpportunityDraft) {
  const iso = localDeadlineIso(d);
  if (!iso) return null;
  const dt = DateTime.fromISO(iso).setZone(d.deadlineTimezone);
  return {
    date: dt.toFormat("ccc d LLL yyyy"),
    time: `${dt.toFormat("h:mma").toLowerCase()} ${zoneLabel(d.deadlineTimezone)}`,
    isToday: dt.hasSame(DateTime.now().setZone(d.deadlineTimezone), "day"),
  };
}

export function OpportunityForm({
  header,
  initial,
  mode,
  id,
}: {
  header: React.ReactNode;
  initial: OpportunityDraft;
  mode: "create" | "edit";
  id?: string;
}) {
  const router = useRouter();
  const [d, setD] = useState<OpportunityDraft>(initial);
  const [confirmed, setConfirmed] = useState(mode === "edit");
  const [changingDeadline, setChangingDeadline] = useState(false);
  const [editing, setEditing] = useState({
    rules: false,
    needs: false,
    steps: false,
    benefits: false,
  });
  const [rulesDirty, setRulesDirty] = useState(false);
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [askSaveAnyway, setAskSaveAnyway] = useState(false);
  const [savedToday, setSavedToday] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const set = <K extends keyof OpportunityDraft>(
    k: K,
    v: OpportunityDraft[K],
  ) => setD((p) => ({ ...p, [k]: v }));
  const pretty = useMemo(() => prettyDeadline(d), [d]);
  const left = timeLeft(localDeadlineIso(d));
  const lowConfidence = d.deadlineConfidence !== "high" && !confirmed;
  const overall = d.eligibilityOverall;

  function editDeadline(k: "deadlineDate" | "deadlineTime", v: string) {
    setD((p) => ({ ...p, [k]: v || null, deadlineConfidence: "high" }));
    setConfirmed(true);
  }

  function setRules(items: EligibilityItem[]) {
    setD((p) => ({
      ...p,
      eligibility: items,
      eligibilityOverall: overallFrom(items),
    }));
    setRulesDirty(true);
  }

  async function checkAgain() {
    setChecking(true);
    setError(null);
    const res = await api<{
      eligibility: EligibilityItem[];
      overall: OpportunityDraft["eligibilityOverall"];
    }>("/api/eligibility", { body: { eligibility: d.eligibility } });
    setChecking(false);
    if (res.error || !res.data) return setError(res.error ?? "Couldn’t check.");
    setD((p) => ({
      ...p,
      eligibility: res.data!.eligibility,
      eligibilityOverall: res.data!.overall,
    }));
    setRulesDirty(false);
    setEditing((e) => ({ ...e, rules: false }));
  }

  async function save(force = false) {
    if (!confirmed) return;
    if (mode === "create" && overall === "not_qualify" && !force) {
      setAskSaveAnyway(true);
      return;
    }
    setAskSaveAnyway(false);
    setSaving(true);
    setError(null);
    const res =
      mode === "create"
        ? await api<{ id?: string; closingToday: boolean }>(
            "/api/opportunities",
            { body: { draft: d } },
          )
        : await api<{ id?: string; closingToday: boolean }>(
            `/api/opportunities/${id}`,
            { method: "PATCH", body: { draft: d } },
          );
    setSaving(false);
    if (res.error || !res.data) return setError(res.error ?? "Couldn’t save.");
    const newId = mode === "create" ? res.data.id! : id!;
    sessionStorage.removeItem(DRAFT_KEY);
    if (res.data.closingToday) {
      setSavedToday(newId);
      return;
    }
    router.push(`/opportunities/${newId}`);
    router.refresh();
  }

  async function remove() {
    setSaving(true);
    const res = await api(`/api/opportunities/${id}`, { method: "DELETE" });
    setSaving(false);
    if (res.error) return setError(res.error);
    router.push("/tracker");
    router.refresh();
  }

  if (savedToday) {
    return (
      <div className="flex flex-1 flex-col gap-4 bg-bg px-page pt-12 pb-8">
        <h1 className="font-display text-h1 leading-[1.1] font-extrabold tracking-[-0.4px]">
          Saved. It closes today.
        </h1>
        <p
          role="alert"
          className="rounded-xl bg-urgent p-4 text-lg leading-normal text-on-fill"
        >
          This one closes today, so there’s no time for reminders. If you want
          it, apply today.
        </p>
        <Link
          href={`/opportunities/${savedToday}`}
          className={`mt-auto ${primaryButton}`}
        >
          Open it
        </Link>
      </div>
    );
  }

  // Phones: one column in reading order (order-*): deadline, eligibility, checklist, then the
  // details, with the save bar stuck to the bottom. 1024px+: the reading column on the left and a
  // side panel (save, name/type/organisation, event, link, delete) that is sticky on tall screens.
  // The column wrappers are display:contents on phones so the order-* classes apply.
  return (
    <div className="flex flex-1 flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_clamp(20rem,28vw,25rem)] lg:items-start lg:gap-x-[clamp(2rem,3.5vw,3.5rem)] lg:gap-y-4">
      <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-4">
        <div className="order-1 flex flex-col pt-1 pb-1">{header}</div>
        {/* Deadline */}
        <section
          aria-labelledby="deadline-h"
          className={`${card} order-2 flex flex-col gap-3`}
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2 id="deadline-h" className={h2}>
              {d.category === "event" ? "Registration deadline" : "Deadline"}
            </h2>
            {left && (
              <span className="font-bold">
                {left.closed ? "Closed" : `${left.phrase} left`}
              </span>
            )}
          </div>

          {pretty ? (
            <p className="font-display text-h3 leading-[1.15] font-extrabold">
              {lowConfidence ? (
                <mark className={guessed}>{pretty.date},</mark>
              ) : (
                `${pretty.date},`
              )}
              <br />
              {lowConfidence ? (
                <mark className={guessed}>{pretty.time}</mark>
              ) : (
                pretty.time
              )}
            </p>
          ) : (
            <p className="font-display text-h3 leading-[1.15] font-extrabold">
              {lowConfidence ? (
                <mark className={guessed}>No deadline found</mark>
              ) : (
                "No deadline"
              )}
            </p>
          )}

          {(d.deadlineReason || d.deadlineSourceText) && (
            <p className="text-base leading-normal text-muted">
              {d.deadlineReason}
              {d.deadlineSourceText && (
                <> We read it from “{d.deadlineSourceText}”.</>
              )}
            </p>
          )}
          {pretty?.isToday && (
            <p className="rounded-xl bg-urgent p-3 leading-normal text-on-fill">
              This closes today, so we won’t be able to send reminders.
            </p>
          )}

          {(changingDeadline || (!pretty && confirmed)) && (
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <label htmlFor="ddate" className="font-bold">
                  Date
                </label>
                <input
                  id="ddate"
                  type="date"
                  value={d.deadlineDate ?? ""}
                  onChange={(e) => editDeadline("deadlineDate", e.target.value)}
                  className={field}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="dtime" className="font-bold">
                  Time
                </label>
                <input
                  id="dtime"
                  type="time"
                  value={d.deadlineTime ?? ""}
                  onChange={(e) => editDeadline("deadlineTime", e.target.value)}
                  className={field}
                />
              </div>
              <p className="col-span-2 text-muted">
                {zoneLabel(d.deadlineTimezone)}. No time? We use 11:59pm.
              </p>
            </div>
          )}

          {!confirmed ? (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setChangingDeadline(true)}
                className={smallButton}
              >
                {pretty ? "Change it" : "Add a date"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmed(true)}
                className="min-h-11 rounded-xl border-[1.5px] border-ink bg-ink px-4 py-1 font-bold text-bg"
              >
                {pretty ? "That’s right" : "There’s no deadline"}
              </button>
            </div>
          ) : (
            !changingDeadline &&
            pretty && (
              <button
                type="button"
                onClick={() => setChangingDeadline(true)}
                className={`self-start ${smallButton}`}
              >
                Change it
              </button>
            )
          )}

          {d.otherDates.length > 0 && (
            <div>
              <h3 className="font-bold">Other dates</h3>
              <ul className="mt-1 flex flex-col gap-1">
                {d.otherDates.map((o, i) => (
                  <li key={i} className="leading-normal">
                    {o.label}:{" "}
                    {o.date && /^\d{4}-\d{2}-\d{2}$/.test(o.date)
                      ? DateTime.fromISO(o.date).toFormat("ccc d LLL yyyy")
                      : (o.date ?? o.sourceText)}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Can you apply? */}
        <section
          aria-labelledby="elig-h"
          className={`${card} order-3 flex flex-col gap-3`}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 id="elig-h" className={h2}>
              Can you apply?
            </h2>
            <button
              type="button"
              onClick={() => setEditing((e) => ({ ...e, rules: !e.rules }))}
              className="min-h-11 px-2 font-bold text-ink underline"
            >
              {editing.rules ? "Done" : "Edit"}
            </button>
          </div>
          {rulesDirty ? (
            <p className="rounded-xl bg-surface p-3">
              You changed the rules. Check them again to update the result.
            </p>
          ) : (
            <OverallResult overall={overall} />
          )}
          {editing.rules ? (
            <StringListEditor
              label="Who can apply"
              items={d.eligibility.map((e) => e.criterion)}
              addLabel="Add a rule"
              onChange={(list) =>
                setRules(
                  list.map((criterion, i) => {
                    const prev = d.eligibility[i];
                    return prev && prev.criterion === criterion
                      ? prev
                      : {
                          criterion,
                          category: prev?.category ?? "other",
                          quote: prev?.quote ?? criterion,
                          result: "unsure",
                          reason: "",
                        };
                  }),
                )
              }
            />
          ) : (
            d.eligibility.length > 0 && (
              <EligibilityList items={d.eligibility} />
            )
          )}
          {(rulesDirty || editing.rules) && (
            <button
              type="button"
              onClick={checkAgain}
              disabled={checking}
              className={smallButton}
            >
              {checking ? "Checking…" : "Check again"}
            </button>
          )}
          {d.eligibility.some((e) => e.result === "unsure") && (
            <Link
              href="/profile"
              className="inline-flex min-h-11 items-center font-bold text-ink hover:text-accent-press"
            >
              Fill in your profile
            </Link>
          )}
        </section>

        {/* What you need */}
        <section
          aria-labelledby="need-h"
          className={`${card} order-4 flex flex-col gap-2`}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 id="need-h" className={h2}>
              What you need
            </h2>
            <button
              type="button"
              onClick={() => setEditing((e) => ({ ...e, needs: !e.needs }))}
              className="min-h-11 px-2 font-bold text-ink underline"
            >
              {editing.needs ? "Done" : "Edit"}
            </button>
          </div>
          {editing.needs ? (
            <NeedsEditor
              items={d.whatYouNeed}
              onChange={(v) => set("whatYouNeed", v)}
            />
          ) : (
            <NeedsChecklist
              items={d.whatYouNeed}
              onToggle={(nid) =>
                set(
                  "whatYouNeed",
                  d.whatYouNeed.map((n) =>
                    n.id === nid ? { ...n, done: !n.done } : n,
                  ),
                )
              }
            />
          )}
        </section>

        {/* How to apply */}
        <section
          aria-labelledby="how-h"
          className={`${card} order-7 flex flex-col gap-2`}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 id="how-h" className={h2}>
              How to apply
            </h2>
            <button
              type="button"
              onClick={() => setEditing((e) => ({ ...e, steps: !e.steps }))}
              className="min-h-11 px-2 font-bold text-ink underline"
            >
              {editing.steps ? "Done" : "Edit"}
            </button>
          </div>
          {editing.steps ? (
            <StringListEditor
              label="Step"
              items={d.howToApply}
              addLabel="Add a step"
              onChange={(v) => set("howToApply", v)}
            />
          ) : d.howToApply.length ? (
            <ol className="flex list-decimal flex-col gap-2 pl-6 leading-normal">
              {d.howToApply.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          ) : (
            <p className="text-muted">The post doesn’t list the steps.</p>
          )}
        </section>

        {/* What you get */}
        <section
          aria-labelledby="get-h"
          className={`${card} order-8 flex flex-col gap-2`}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 id="get-h" className={h2}>
              What you get
            </h2>
            <button
              type="button"
              onClick={() =>
                setEditing((e) => ({ ...e, benefits: !e.benefits }))
              }
              className="min-h-11 px-2 font-bold text-ink underline"
            >
              {editing.benefits ? "Done" : "Edit"}
            </button>
          </div>
          {editing.benefits ? (
            <StringListEditor
              label="Benefit"
              items={d.benefits}
              addLabel="Add a benefit"
              onChange={(v) => set("benefits", v)}
            />
          ) : d.benefits.length ? (
            <ul className="flex flex-col gap-1 leading-normal">
              {d.benefits.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">The post doesn’t say.</p>
          )}
        </section>
      </div>

      <div className="contents lg:flex lg:flex-col lg:gap-4 tall:sticky tall:top-8">
        {/* Save bar */}
        <div className="sticky bottom-0 z-10 order-last bleed-page mt-auto flex flex-col gap-2 border-t border-line bg-bg px-page pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] lg:static lg:order-first lg:mx-0 lg:mt-0 lg:rounded-card lg:border lg:bg-card lg:p-4">
          {error && (
            <p role="alert" className="rounded-xl bg-surface p-3 font-bold">
              {error}
            </p>
          )}
          {askSaveAnyway ? (
            <div
              role="alertdialog"
              aria-labelledby="anyway-h"
              className="flex flex-col gap-2"
            >
              <p id="anyway-h" className="font-display text-h2 font-extrabold">
                Save anyway?
              </p>
              <p className="leading-normal">
                {OVERALL_LABEL.not_qualify}:{" "}
                {d.eligibility
                  .filter((e) => e.result === "does_not_meet")
                  .map((e) => e.criterion)
                  .join("; ")}
                .
              </p>
              <button
                type="button"
                onClick={() => save(true)}
                disabled={saving}
                className={primaryButton}
              >
                {saving ? "Saving…" : "Save anyway"}
              </button>
              <button
                type="button"
                onClick={() => setAskSaveAnyway(false)}
                className={quietButton}
              >
                Go back
              </button>
            </div>
          ) : (
            <>
              {!confirmed && (
                <p className="text-center text-muted">
                  Check the deadline above first.
                </p>
              )}
              {/* Phones: "Don’t save" sits beside the button to keep the bar short. */}
              <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 lg:flex lg:flex-col">
                <button
                  type="button"
                  onClick={() => save()}
                  disabled={!confirmed || saving}
                  className={`${primaryButton} disabled:cursor-not-allowed disabled:bg-line disabled:text-muted`}
                >
                  {saving
                    ? "Saving…"
                    : mode === "create"
                      ? "Save and remind me"
                      : "Save changes"}
                </button>
                <Link
                  href={mode === "create" ? "/tracker" : `/opportunities/${id}`}
                  onClick={() =>
                    mode === "create" && sessionStorage.removeItem(DRAFT_KEY)
                  }
                  className={`${quietButton} order-first px-3 lg:order-last`}
                >
                  {mode === "create" ? "Don’t save" : "Cancel"}
                </Link>
              </div>
            </>
          )}
        </div>
        {/* Name, type, organisation */}
        <section className={`${card} order-5 flex flex-col gap-2`}>
          <label htmlFor="title" className="font-bold">
            Name
          </label>
          {/* Grows to show a long name in full; still one line of text (Enter and line breaks are dropped). */}
          <textarea
            id="title"
            rows={1}
            value={d.title}
            onChange={(e) =>
              set("title", e.target.value.replace(/\s*\n\s*/g, " "))
            }
            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
            className={`${field} field-sizing-content resize-none py-3 leading-snug`}
          />
          <label htmlFor="type" className="mt-2 font-bold">
            Type
          </label>
          <select
            id="type"
            value={d.category}
            onChange={(e) =>
              set("category", e.target.value as OpportunityDraft["category"])
            }
            className={field}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </select>
          <label htmlFor="org" className="mt-2 font-bold">
            Organisation
          </label>
          <input
            id="org"
            value={d.organisation}
            onChange={(e) => set("organisation", e.target.value)}
            className={field}
          />
        </section>

        {d.category === "event" && (
          <section
            aria-labelledby="event-h"
            className={`${card} order-6 flex flex-col gap-3`}
          >
            <h2 id="event-h" className={h2}>
              Event starts
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <label htmlFor="edate" className="font-bold">
                  Date
                </label>
                <input
                  id="edate"
                  type="date"
                  value={d.eventDate ?? ""}
                  onChange={(e) => set("eventDate", e.target.value || null)}
                  className={field}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="etime" className="font-bold">
                  Time
                </label>
                <input
                  id="etime"
                  type="time"
                  value={d.eventTime ?? ""}
                  onChange={(e) => set("eventTime", e.target.value || null)}
                  className={field}
                />
              </div>
              <p className="col-span-2 text-muted">
                {zoneLabel(d.deadlineTimezone)}. No time? We add it as an
                all-day event.
              </p>
            </div>
          </section>
        )}

        <section className={`${card} order-9 flex flex-col gap-2`}>
          <label htmlFor="applylink" className="font-bold">
            Application link
          </label>
          <input
            id="applylink"
            type="url"
            inputMode="url"
            value={d.applicationUrl}
            onChange={(e) => set("applicationUrl", e.target.value)}
            className={field}
          />
          <FullPost text={d.rawInput} sourceType={d.sourceType} />
        </section>

        {mode === "edit" && (
          <section className={`${card} order-10 flex flex-col gap-2`}>
            {confirmDelete ? (
              <>
                <p className="font-bold">
                  Delete this opportunity? Its reminders stop too.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className={smallButton}
                  >
                    Keep it
                  </button>
                  <button
                    type="button"
                    onClick={remove}
                    disabled={saving}
                    className="min-h-11 rounded-xl border-[1.5px] border-ink bg-ink px-4 py-1 font-bold text-bg"
                  >
                    Delete
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className={`${quietButton} text-ink`}
              >
                Delete this opportunity
              </button>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

function NeedsEditor({
  items,
  onChange,
}: {
  items: NeedItem[];
  onChange: (v: NeedItem[]) => void;
}) {
  const update = (i: number, patch: Partial<NeedItem>) =>
    onChange(items.map((n, j) => (j === i ? { ...n, ...patch } : n)));
  return (
    <div className="flex flex-col gap-4">
      {items.map((n, i) => (
        <div
          key={n.id}
          className="flex flex-col gap-1 border-t border-line pt-3 first:border-t-0 first:pt-0"
        >
          <label htmlFor={`need-${n.id}`} className="font-bold">
            Item {i + 1}
          </label>
          <input
            id={`need-${n.id}`}
            value={n.item}
            onChange={(e) => update(i, { item: e.target.value })}
            className={field}
          />
          <label htmlFor={`need-d-${n.id}`} className="mt-1 font-bold">
            Details
          </label>
          <textarea
            id={`need-d-${n.id}`}
            value={n.details}
            onChange={(e) => update(i, { details: e.target.value })}
            rows={2}
            className="rounded-xl border-[1.5px] border-line bg-card p-3 text-base leading-normal"
          />
          <button
            type="button"
            onClick={() => onChange(items.filter((_, j) => j !== i))}
            className="min-h-11 self-start px-1 font-bold text-ink underline"
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          onChange([
            ...items,
            {
              id: crypto.randomUUID(),
              item: "",
              type: "other",
              details: "",
              quote: "",
              done: false,
            },
          ])
        }
        className={smallButton}
      >
        Add an item
      </button>
    </div>
  );
}
