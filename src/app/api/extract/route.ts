import { DateTime } from "luxon";
import { extractOpportunity, type Extraction, type ExtractInput } from "@/lib/ai/extract";
import { errorJson, requireUser } from "@/lib/api";
import { fetchPageText, normaliseUrl } from "@/lib/fetch-page";
import { GEMINI_MODEL } from "@/lib/gemini";
import {
  addEligibility,
  buildDraft,
  DAILY_READ_LIMIT,
  isQuotaError,
  LINK_CACHE_DAYS,
  placeholderTitle,
  readsToday,
  type StoredInput,
} from "@/lib/read/pipeline";
import { createAdminClient } from "@/lib/supabase/admin";
import type { SourceType } from "@/lib/types";

export const maxDuration = 60;

type Body = {
  type: SourceType;
  text?: string;
  url?: string;
  images?: { mimeType: string; data: string }[]; // base64, no data: prefix
};

/** One line of the NDJSON progress stream the Add and Share screens read. */
export type ReadEvent =
  | { type: "step"; step: "opening" | "reading" | "checking" }
  | { type: "error"; error: string; needsPaste?: boolean }
  | { type: "queued"; id: string; message: string }
  | { type: "done"; draft: import("@/lib/types").OpportunityDraft };

const PASTE_MESSAGE =
  "We couldn’t open that page. Some sites, like Google Forms and LinkedIn, don’t let us in. Open the link, copy the text and paste it in the Text tab instead.";
const SLOW_MESSAGE = "That page took too long to open. Copy the text from the page and paste it in the Text tab instead.";

// POST /api/extract — read a post (text, a link, or up to 3 screenshots).
// Validation and limit errors come back as JSON; otherwise the response is an NDJSON stream of ReadEvents.
export async function POST(req: Request) {
  const t0 = Date.now();
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const { db, user, profile, timezone } = auth;

  let body: Body;
  try {
    body = await req.json();
  } catch {
    return errorJson("Bad request.");
  }

  // Validate input up front.
  let input: StoredInput;
  if (body.type === "text") {
    const text = (body.text ?? "").trim();
    if (text.length < 20) return errorJson("Paste the whole message so we can read it.");
    input = { type: "text", text: text.slice(0, 15_000) };
  } else if (body.type === "link") {
    const url = normaliseUrl(body.url ?? "");
    if (!url) return errorJson("That doesn’t look like a link. Check it and try again.");
    input = { type: "link", url, pageText: "" };
  } else if (body.type === "screenshot") {
    const images = (body.images ?? []).slice(0, 3).filter((i) => /^image\/(png|jpe?g|webp)$/.test(i.mimeType) && i.data);
    if (!images.length) return errorJson("Choose at least one screenshot.");
    if (images.some((i) => i.data.length > 3_000_000)) return errorJson("One of the images is too large. Try a smaller screenshot.");
    input = { type: "screenshot", images };
  } else {
    return errorJson("Bad request.");
  }

  // A link read before (by anyone) is reused: no page fetch, no model call, doesn't count towards the limit.
  const admin = createAdminClient();
  let cached: { page_text: string; extraction: Extraction; model: string } | null = null;
  if (input.type === "link") {
    const since = DateTime.now().minus({ days: LINK_CACHE_DAYS }).toUTC().toISO();
    const { data } = await admin.from("link_reads").select("page_text, extraction, model").eq("url", input.url).gte("created_at", since).maybeSingle();
    cached = data;
  }

  if (!cached && (await readsToday(admin, user.id, timezone)) >= DAILY_READ_LIMIT) {
    return errorJson(
      `You’ve read ${DAILY_READ_LIMIT} posts today, which is the daily limit. Come back tomorrow and we’ll read more for you.`,
      429,
      { limit: true },
    );
  }

  const logBase = { user_id: user.id, model: GEMINI_MODEL, source_url: input.type === "link" ? input.url : null };
  const logExtra = (row: { input_type: string; raw_response?: string | null; error?: string | null }) =>
    db.from("extraction_logs").insert({ ...logBase, ...row });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (e: ReadEvent) => controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
      let fetchMs: number | null = null;
      let modelMs = 0;
      try {
        // 1. Open the page.
        let rawInput = input.type === "text" ? input.text : input.type === "screenshot" ? `[${input.images.length} screenshot(s)]` : "";
        let ex: Extraction | null = null;
        let raw = "";
        if (input.type === "link") {
          if (cached) {
            input.pageText = cached.page_text;
            ex = cached.extraction;
            raw = JSON.stringify(cached.extraction);
          } else {
            send({ type: "step", step: "opening" });
            const page = await fetchPageText(input.url);
            fetchMs = page.ms;
            if (!page.ok) {
              await logExtra({ input_type: "link", error: `page ${page.reason} after ${page.ms}ms` });
              send({ type: "error", error: page.reason === "timeout" ? SLOW_MESSAGE : PASTE_MESSAGE, needsPaste: true });
              return;
            }
            input.pageText = page.text;
          }
          rawInput = `${input.url}\n\n${input.pageText}`;
        }

        // 2. Read it with Gemini.
        send({ type: "step", step: "reading" });
        if (!ex) {
          const modelInput: ExtractInput =
            input.type === "screenshot"
              ? { kind: "images", images: input.images }
              : { kind: "text", text: input.type === "link" ? `Source: ${input.url}\n\n${input.pageText}` : input.text };
          const m0 = Date.now();
          try {
            const res = await extractOpportunity(modelInput, { today: DateTime.now().setZone(timezone).toISODate()!, timezone });
            modelMs += Date.now() - m0;
            ex = res.data;
            raw = res.raw;
          } catch (e) {
            modelMs += Date.now() - m0;
            const msg = e instanceof Error ? e.message : String(e);
            if (isQuotaError(e)) {
              // Busy: save it now with status "reading"; the cron finishes it later.
              const s0 = Date.now();
              const { data: row, error } = await db
                .from("opportunities")
                .insert({
                  user_id: user.id,
                  title: placeholderTitle(input),
                  status: "reading",
                  source_type: input.type,
                  raw_input: rawInput.slice(0, 60_000),
                  read_input: input,
                  application_url: input.type === "link" ? input.url : null,
                })
                .select("id")
                .single();
              await db.from("extraction_logs").insert({
                ...logBase, input_type: input.type, error: `queued: ${msg}`.slice(0, 2000),
                fetch_ms: fetchMs, model_ms: modelMs, save_ms: Date.now() - s0, total_ms: Date.now() - t0,
              });
              if (error || !row) throw error ?? new Error("queue failed");
              send({ type: "queued", id: row.id, message: "Saved. We’ll finish reading this shortly." });
              return;
            }
            await db.from("extraction_logs").insert({
              ...logBase, input_type: input.type, error: msg.slice(0, 2000), fetch_ms: fetchMs, model_ms: modelMs, total_ms: Date.now() - t0,
            });
            send({ type: "error", error: "We couldn’t read that just now. Please try again." });
            return;
          }
        }

        if (!ex.isOpportunity) {
          await db.from("extraction_logs").insert({
            ...logBase, input_type: input.type, raw_response: raw, cached: !!cached, error: "not an opportunity",
            fetch_ms: fetchMs, model_ms: modelMs, total_ms: Date.now() - t0,
          });
          send({ type: "error", error: "This doesn’t look like a scholarship, internship, job, grant or event. Check you copied the whole post." });
          return;
        }
        if (input.type === "link" && !cached) {
          await admin.from("link_reads").upsert({ url: input.url, page_text: input.pageText, extraction: ex, model: GEMINI_MODEL, created_at: new Date().toISOString() });
        }

        // 3. Check eligibility against the profile.
        send({ type: "step", step: "checking" });
        const draft = buildDraft(ex, {
          timezone,
          sourceType: input.type,
          rawInput,
          url: input.type === "link" ? input.url : undefined,
        });
        const e0 = Date.now();
        await addEligibility(draft, profile, logExtra);
        modelMs += Date.now() - e0;

        const { data: log } = await db
          .from("extraction_logs")
          .insert({
            ...logBase, input_type: input.type, raw_response: raw, cached: !!cached,
            fetch_ms: fetchMs, model_ms: modelMs, total_ms: Date.now() - t0,
          })
          .select("id")
          .single();
        draft.logId = log?.id ?? null;
        send({ type: "done", draft });
      } catch (e) {
        await logExtra({ input_type: input.type, error: e instanceof Error ? e.message : String(e) }).then(undefined, () => {});
        send({ type: "error", error: "Something went wrong. Please try again." });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" },
  });
}
