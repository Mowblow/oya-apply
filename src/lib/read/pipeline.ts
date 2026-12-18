import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { DateTime } from "luxon";
import { checkEligibility } from "@/lib/ai/eligibility";
import type { Extraction } from "@/lib/ai/extract";
import { buildDeadlineAt, buildEventAt, resolveZone } from "@/lib/dates";
import { CATEGORIES, overallFrom, type OpportunityDraft, type ProfileRow, type SourceType } from "@/lib/types";

export const READ_TYPES = ["text", "link", "screenshot"] as const;
export const DAILY_READ_LIMIT = 15;
export const LINK_CACHE_DAYS = 14;

/** What a queued read needs to be retried later (stored on opportunities.read_input). */
export type StoredInput =
  | { type: "text"; text: string }
  | { type: "link"; url: string; pageText: string }
  | { type: "screenshot"; images: { mimeType: string; data: string }[] };

/** Gemini rate limit / quota errors: queue the read and retry from the cron. */
export function isQuotaError(e: unknown) {
  const err = e as { status?: number; code?: number; message?: string };
  const msg = String(err?.message ?? e);
  return err?.status === 429 || err?.code === 429 || /\b429\b|RESOURCE_EXHAUSTED|quota|rate limit/i.test(msg);
}

/** Reads (not cached, not eligibility re-checks) this user has made today, in their timezone. */
export async function readsToday(db: SupabaseClient, userId: string, timezone: string) {
  const start = DateTime.now().setZone(timezone).startOf("day").toUTC().toISO()!;
  const { count } = await db
    .from("extraction_logs")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .in("input_type", READ_TYPES as unknown as string[])
    .eq("cached", false)
    .gte("created_at", start);
  return count ?? 0;
}

/** A short placeholder title for a queued read. */
export function placeholderTitle(input: StoredInput) {
  if (input.type === "text") {
    const line = input.text.split("\n").map((l) => l.replace(/[*_~]/g, "").trim()).find((l) => l.length > 3);
    if (line) return line.slice(0, 90);
  }
  if (input.type === "link") {
    try {
      return `Post from ${new URL(input.url).hostname.replace(/^www\./, "")}`;
    } catch {}
  }
  return input.type === "screenshot" ? "Post from your screenshots" : "Saved post";
}

/** Turn the model's answer into an editable draft. Deadline (and event start) built in code. */
export function buildDraft(
  ex: Extraction,
  opts: { timezone: string; sourceType: SourceType; rawInput: string; url?: string },
): OpportunityDraft {
  const zone = resolveZone(ex.deadline.timezone, opts.timezone);
  let confidence = ex.deadline.confidence;
  let reason = ex.deadline.reason;
  let sourceText = ex.deadline.sourceText ?? "";
  let date = confidence === "none" ? null : ex.deadline.date;
  let time = ex.deadline.time;
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) date = null;
  let deadlineAt = buildDeadlineAt(date, time, zone);
  if (!deadlineAt) confidence = "none";
  if (deadlineAt && !time && confidence === "high") {
    confidence = "low";
    reason = `${reason} The post gives no time, so we used 11:59pm.`.trim();
  }
  if (deadlineAt && new Date(deadlineAt) < new Date()) {
    confidence = "low";
    reason = `${reason} This date has already passed. Check the post.`.trim();
  }

  // Events: keep the start time; with no registration deadline, remind before the event starts.
  const category = CATEGORIES.includes(ex.category) ? ex.category : "other";
  let eventDate: string | null = null;
  let eventTime: string | null = null;
  if (category === "event" && ex.eventStart?.date) {
    const evZone = resolveZone(ex.eventStart.timezone, zone);
    const evAt = buildEventAt(ex.eventStart.date, ex.eventStart.time, evZone);
    if (evAt) {
      const local = DateTime.fromISO(evAt).setZone(zone);
      eventDate = local.toISODate();
      eventTime = ex.eventStart.time ? local.toFormat("HH:mm") : null;
      if (!deadlineAt) {
        date = eventDate;
        time = eventTime ?? "00:00";
        deadlineAt = buildDeadlineAt(date, time, zone);
        confidence = "low";
        sourceText = ex.eventStart.sourceText ?? "";
        reason = "There’s no registration deadline, so we’ll remind you before the event starts.";
      }
    }
  }

  return {
    title: ex.title ?? "",
    category,
    organisation: ex.organisation ?? "",
    deadlineDate: deadlineAt ? date : null,
    deadlineTime: deadlineAt ? (time ?? "23:59") : null,
    deadlineTimezone: zone,
    deadlineAt,
    deadlineSourceText: sourceText,
    deadlineConfidence: confidence,
    deadlineReason: reason,
    opensAt: ex.opensOn,
    otherDates: ex.otherDates,
    benefits: ex.benefits,
    eligibility: ex.eligibility.map((e) => ({ ...e })),
    eligibilityOverall: overallFrom(ex.eligibility),
    whatYouNeed: ex.whatYouNeed.map((n) => ({ ...n, id: crypto.randomUUID(), done: false })),
    howToApply: ex.howToApply,
    applicationUrl: ex.applicationUrl ?? opts.url ?? "",
    sourceType: opts.sourceType,
    rawInput: opts.rawInput,
    missing: ex.missing,
    eventDate,
    eventTime,
  };
}

/** Strict per-criterion check against the profile; overall decided in code. Logs the call. */
export async function addEligibility(
  draft: OpportunityDraft,
  profile: ProfileRow | null,
  log: (row: { input_type: string; raw_response?: string | null; error?: string | null }) => unknown,
) {
  try {
    const checked = await checkEligibility(draft.eligibility, profile);
    if (checked.raw) await log({ input_type: "eligibility", raw_response: checked.raw });
    draft.eligibility = checked.items;
  } catch (e) {
    await log({ input_type: "eligibility", error: e instanceof Error ? e.message : String(e) });
    draft.eligibility = draft.eligibility.map((x) => ({ ...x, result: "unsure" as const, reason: "We couldn’t check this one." }));
  }
  draft.eligibilityOverall = overallFrom(draft.eligibility);
  return draft;
}
