import "server-only";

import { buildDeadlineAt, buildEventAt, resolveZone } from "@/lib/dates";
import {
  CATEGORIES,
  ELIGIBILITY_CATEGORIES,
  NEED_TYPES,
  overallFrom,
  type Confidence,
  type EligibilityItem,
  type NeedItem,
  type OpportunityDraft,
} from "@/lib/types";

const s = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const arr = <T,>(v: unknown, max = 50): T[] => (Array.isArray(v) ? (v.slice(0, max) as T[]) : []);
const strs = (v: unknown) => arr<unknown>(v).map((x) => s(x)).filter(Boolean);

export function cleanEligibility(v: unknown): EligibilityItem[] {
  return arr<Record<string, unknown>>(v)
    .map((e) => ({
      criterion: s(e.criterion, 500),
      category: (ELIGIBILITY_CATEGORIES as readonly string[]).includes(e.category as string)
        ? (e.category as EligibilityItem["category"])
        : "other",
      quote: s(e.quote, 1000),
      result: (["meets", "does_not_meet", "unsure"] as const).find((r) => r === e.result) ?? "unsure",
      reason: s(e.reason, 1000),
      profileField: s(e.profileField, 50) || null,
    }))
    .filter((e) => e.criterion);
}

export function cleanNeeds(v: unknown): NeedItem[] {
  return arr<Record<string, unknown>>(v)
    .map((n) => ({
      id: s(n.id, 64) || crypto.randomUUID(),
      item: s(n.item, 300),
      type: (NEED_TYPES as readonly string[]).includes(n.type as string) ? (n.type as NeedItem["type"]) : "other",
      details: s(n.details, 2000),
      quote: s(n.quote, 2000),
      done: n.done === true,
    }))
    .filter((n) => n.item);
}

/** Validate a draft from the client and turn it into a DB row (deadline rebuilt in UTC on the server). */
export function draftToRow(d: Partial<OpportunityDraft>, userTimezone: string) {
  const zone = resolveZone(s(d.deadlineTimezone, 64), userTimezone);
  const deadlineAt = buildDeadlineAt(d.deadlineDate ?? null, d.deadlineTime ?? null, zone);
  const eligibility = cleanEligibility(d.eligibility);
  const confidence: Confidence = !deadlineAt
    ? "none"
    : (["high", "low", "none"] as const).find((c) => c === d.deadlineConfidence) ?? "low";
  const url = s(d.applicationUrl, 2000);
  const category = CATEGORIES.find((c) => c === d.category) ?? "other";
  const eventDate = s(d.eventDate, 10);
  const eventStartsAt =
    category === "event" && /^\d{4}-\d{2}-\d{2}$/.test(eventDate) ? buildEventAt(eventDate, s(d.eventTime, 5) || null, zone) : null;
  return {
    title: s(d.title, 300) || "Untitled opportunity",
    category,
    event_starts_at: eventStartsAt,
    needs_review: false,
    organisation: s(d.organisation, 300) || null,
    deadline_at: deadlineAt,
    deadline_source_text: s(d.deadlineSourceText, 1000) || null,
    deadline_confidence: confidence,
    opens_at: d.opensAt && /^\d{4}-\d{2}-\d{2}/.test(d.opensAt) ? d.opensAt : null,
    other_dates: arr(d.otherDates, 20),
    benefits: strs(d.benefits),
    eligibility,
    eligibility_overall: overallFrom(eligibility),
    what_you_need: cleanNeeds(d.whatYouNeed),
    how_to_apply: strs(d.howToApply),
    application_url: url ? (/^https?:\/\//i.test(url) ? url : `https://${url}`) : null,
    source_type: (["text", "link", "screenshot"] as const).find((t) => t === d.sourceType) ?? "text",
    raw_input: s(d.rawInput, 60_000) || null,
  };
}
