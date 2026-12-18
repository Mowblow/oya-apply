import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { planReminders, type SchedulePlan } from "./schedule";

/**
 * Delete unsent reminders for an opportunity and write new ones for its deadline.
 * A kind that was already sent is not written again (ids are opportunityId_kind).
 */
export async function rescheduleReminders(
  db: SupabaseClient,
  opts: { opportunityId: string; userId: string; deadlineAt: string | null; timezone: string; active: boolean },
): Promise<SchedulePlan> {
  const { error: delError } = await db
    .from("reminders")
    .delete()
    .eq("opportunity_id", opts.opportunityId)
    .is("sent_at", null);
  if (delError) throw delError;

  const plan = planReminders(opts.deadlineAt, opts.timezone);
  if (!opts.active || !plan.reminders.length) return plan;

  const { data: sent, error: sentError } = await db
    .from("reminders")
    .select("kind")
    .eq("opportunity_id", opts.opportunityId)
    .not("sent_at", "is", null);
  if (sentError) throw sentError;
  const sentKinds = new Set((sent ?? []).map((r) => r.kind));

  const rows = plan.reminders
    .filter((r) => !sentKinds.has(r.kind))
    .map((r) => ({
      id: `${opts.opportunityId}_${r.kind}`,
      user_id: opts.userId,
      opportunity_id: opts.opportunityId,
      kind: r.kind,
      send_at: r.sendAt,
    }));
  if (rows.length) {
    const { error } = await db.from("reminders").insert(rows);
    if (error) throw error;
  }
  return plan;
}

/** Set cancelled_at on every unsent reminder for one opportunity, or for all of a user's. */
export async function cancelReminders(db: SupabaseClient, by: { opportunityId: string } | { userId: string }) {
  let q = db
    .from("reminders")
    .update({ cancelled_at: new Date().toISOString() })
    .is("sent_at", null)
    .is("cancelled_at", null);
  q = "opportunityId" in by ? q.eq("opportunity_id", by.opportunityId) : q.eq("user_id", by.userId);
  const { error } = await q;
  if (error) throw error;
}
