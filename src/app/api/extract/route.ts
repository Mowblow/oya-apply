import { DateTime } from "luxon";
import { checkEligibility } from "@/lib/ai/eligibility";
import { extractOpportunity, type Extraction, type ExtractInput } from "@/lib/ai/extract";
import { errorJson, json, requireUser } from "@/lib/api";
import { buildDeadlineAt, resolveZone } from "@/lib/dates";
import { fetchPageText } from "@/lib/fetch-page";
import { GEMINI_MODEL } from "@/lib/gemini";
import { CATEGORIES, overallFrom, type OpportunityDraft, type SourceType } from "@/lib/types";

export const maxDuration = 60;

type Body = {
  type: SourceType;
  text?: string;
  url?: string;
  images?: { mimeType: string; data: string }[]; // base64, no data: prefix
};

const PASTE_MESSAGE =
  "We couldn’t read that page. Some sites, like Google Forms and LinkedIn, don’t let us in. Open the link, copy the text and paste it in the Text tab instead.";

// POST /api/extract — read a post (text, a link's page text, or up to 3 screenshots) with Gemini.
export async function POST(req: Request) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const { db, user, profile, timezone } = auth;

  let body: Body;
  try {
    body = await req.json();
  } catch {
    return errorJson("Bad request.");
  }

  const log = (row: { input_type: string; raw_response?: string | null; error?: string | null; model?: string }) =>
    db.from("extraction_logs").insert({ user_id: user.id, model: row.model ?? GEMINI_MODEL, ...row });

  // 1. Build the model input.
  let input: ExtractInput;
  let rawInput = "";
  if (body.type === "text") {
    rawInput = (body.text ?? "").trim();
    if (rawInput.length < 20) return errorJson("Paste the whole message so we can read it.");
    input = { kind: "text", text: rawInput.slice(0, 60_000) };
  } else if (body.type === "link") {
    const url = (body.url ?? "").trim();
    if (!url) return errorJson("Add a link first.");
    const page = await fetchPageText(url);
    if (!page || page.length < 300) {
      await log({ input_type: "link", error: `fetch failed or too short (${page?.length ?? 0} chars): ${url}` });
      return errorJson(PASTE_MESSAGE, 422, { needsPaste: true });
    }
    rawInput = `${url}\n\n${page}`;
    input = { kind: "text", text: `Source: ${url}\n\n${page}` };
  } else if (body.type === "screenshot") {
    const images = (body.images ?? []).slice(0, 3).filter((i) => /^image\/(png|jpe?g|webp|heic|heif)$/.test(i.mimeType) && i.data);
    if (!images.length) return errorJson("Choose at least one screenshot.");
    if (images.some((i) => i.data.length > 4_000_000)) return errorJson("One of the images is too large. Try a smaller screenshot.");
    rawInput = `[${images.length} screenshot(s)]`;
    input = { kind: "images", images };
  } else {
    return errorJson("Bad request.");
  }

  // 2. Ask Gemini, logging every call.
  const today = DateTime.now().setZone(timezone).toISODate()!;
  let ex: Extraction;
  try {
    const res = await extractOpportunity(input, { today, timezone });
    ex = res.data;
    await log({ input_type: body.type, raw_response: res.raw, model: res.model });
  } catch (e) {
    await log({ input_type: body.type, error: e instanceof Error ? e.message : String(e) });
    return errorJson("We couldn’t read that just now. Please try again.", 502);
  }

  if (!ex.isOpportunity) {
    return errorJson("This doesn’t look like a scholarship, internship, job or grant. Check you copied the whole post.", 422, {
      notOpportunity: true,
    });
  }

  // 3. Deadline in UTC, built in code (not by the model). No time → 23:59; no timezone → the user's.
  const zone = resolveZone(ex.deadline.timezone, timezone);
  let confidence = ex.deadline.confidence;
  let reason = ex.deadline.reason;
  let date = confidence === "none" ? null : ex.deadline.date;
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) date = null;
  const deadlineAt = buildDeadlineAt(date, ex.deadline.time, zone);
  if (!deadlineAt) confidence = "none";
  if (!ex.deadline.time && confidence === "high") {
    confidence = "low";
    reason = `${reason} The post gives no time, so we used 11:59pm.`.trim();
  }
  if (deadlineAt && new Date(deadlineAt) < new Date()) {
    confidence = "low";
    reason = `${reason} This date has already passed. Check the post.`.trim();
  }

  // 4. Strict eligibility check against the profile; the overall result is decided in code.
  let eligibility = ex.eligibility.map((e) => ({ ...e }));
  try {
    const checked = await checkEligibility(eligibility, profile);
    eligibility = checked.items;
    if (checked.raw) await log({ input_type: "eligibility", raw_response: checked.raw });
  } catch (e) {
    await log({ input_type: "eligibility", error: e instanceof Error ? e.message : String(e) });
    eligibility = eligibility.map((e) => ({ ...e, result: "unsure" as const, reason: "We couldn’t check this one." }));
  }

  const draft: OpportunityDraft = {
    title: ex.title ?? "",
    category: CATEGORIES.includes(ex.category) ? ex.category : "other",
    organisation: ex.organisation ?? "",
    deadlineDate: deadlineAt ? date : null,
    deadlineTime: deadlineAt ? (ex.deadline.time ?? "23:59") : null,
    deadlineTimezone: zone,
    deadlineAt,
    deadlineSourceText: ex.deadline.sourceText ?? "",
    deadlineConfidence: confidence,
    deadlineReason: reason,
    opensAt: ex.opensOn,
    otherDates: ex.otherDates,
    benefits: ex.benefits,
    eligibility,
    eligibilityOverall: overallFrom(eligibility),
    whatYouNeed: ex.whatYouNeed.map((n) => ({ ...n, id: crypto.randomUUID(), done: false })),
    howToApply: ex.howToApply,
    applicationUrl: ex.applicationUrl ?? (body.type === "link" ? (body.url ?? "") : ""),
    sourceType: body.type,
    rawInput,
    missing: ex.missing,
  };
  return json({ draft });
}
