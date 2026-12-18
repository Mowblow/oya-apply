import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { DateTime } from "luxon";
import { extractOpportunity, type ExtractInput } from "@/lib/ai/extract";
import { GEMINI_MODEL } from "@/lib/gemini";
import { draftToRow } from "@/lib/opportunity-row";
import { addEligibility, buildDraft, isQuotaError, type StoredInput } from "@/lib/read/pipeline";
import { rescheduleReminders } from "@/lib/reminders/server";
import type { ProfileRow } from "@/lib/types";

export const MAX_READ_ATTEMPTS = 3;
const PER_RUN = 5;

/**
 * Finish reads that were saved with status "reading" because Gemini was busy.
 * Runs from the cron (service role). Up to 3 attempts in all (the first one was the user's own);
 * after the last it's saved as-is with needs_review so the user fills it in.
 */
export async function retryPendingReads(db: SupabaseClient) {
  const summary = { tried: 0, finished: 0, failed: 0, gaveUp: 0, stoppedForQuota: false };
  const { data: rows, error } = await db
    .from("opportunities")
    .select("id, user_id, source_type, raw_input, read_input, read_attempts, application_url")
    .eq("status", "reading")
    .lt("read_attempts", MAX_READ_ATTEMPTS)
    .order("created_at", { ascending: true })
    .limit(PER_RUN);
  if (error) throw error;

  for (const row of rows ?? []) {
    summary.tried++;
    const attempts = (row.read_attempts ?? 0) + 1;
    const { data: profile } = await db.from("profiles").select("*").eq("id", row.user_id).maybeSingle<ProfileRow>();
    const timezone = profile?.timezone || "Africa/Lagos";
    const input = row.read_input as StoredInput | null;
    const log = (r: { input_type: string; raw_response?: string | null; error?: string | null }) =>
      db.from("extraction_logs").insert({ user_id: row.user_id, model: GEMINI_MODEL, ...r });
    const t0 = Date.now();

    try {
      if (!input) throw new Error("nothing stored to read");
      const modelInput: ExtractInput =
        input.type === "screenshot"
          ? { kind: "images", images: input.images }
          : { kind: "text", text: input.type === "link" ? `Source: ${input.url}\n\n${input.pageText}` : input.text };
      const m0 = Date.now();
      const res = await extractOpportunity(modelInput, { today: DateTime.now().setZone(timezone).toISODate()!, timezone });
      const modelMs = Date.now() - m0;
      const draft = buildDraft(res.data, {
        timezone,
        sourceType: input.type,
        rawInput: row.raw_input ?? "",
        url: input.type === "link" ? input.url : undefined,
      });
      if (!res.data.isOpportunity) draft.title = draft.title || "Check this post";
      await addEligibility(draft, profile, log);

      const s0 = Date.now();
      const fields = draftToRow(draft, timezone);
      const { error: upErr } = await db
        .from("opportunities")
        .update({ ...fields, status: "saved", needs_review: true, read_input: null, read_attempts: attempts, read_error: null })
        .eq("id", row.id)
        .eq("status", "reading");
      if (upErr) throw upErr;
      await rescheduleReminders(db, {
        opportunityId: row.id,
        userId: row.user_id,
        deadlineAt: fields.deadline_at,
        timezone,
        active: profile?.reminders_enabled ?? true,
      });
      await db.from("extraction_logs").insert({
        user_id: row.user_id, model: GEMINI_MODEL, input_type: `retry_${input.type}`, raw_response: res.raw,
        source_url: input.type === "link" ? input.url : null, model_ms: modelMs, save_ms: Date.now() - s0, total_ms: Date.now() - t0,
      });
      summary.finished++;
    } catch (e) {
      const msg = (e instanceof Error ? e.message : String(e)).slice(0, 2000);
      const last = attempts >= MAX_READ_ATTEMPTS;
      await db
        .from("opportunities")
        .update(
          last
            ? { status: "saved", needs_review: true, read_attempts: attempts, read_error: msg, read_input: null }
            : { read_attempts: attempts, read_error: msg },
        )
        .eq("id", row.id);
      await log({ input_type: `retry_${input?.type ?? "text"}`, error: msg });
      if (last) summary.gaveUp++;
      else summary.failed++;
      // Still over quota: leave the rest for the next run.
      if (isQuotaError(e)) {
        summary.stoppedForQuota = true;
        break;
      }
    }
  }
  return summary;
}
