import { errorJson, json, requireUser } from "@/lib/api";
import { draftToRow } from "@/lib/opportunity-row";
import { rescheduleReminders } from "@/lib/reminders/server";
import type { OpportunityDraft } from "@/lib/types";

// POST /api/opportunities — save a confirmed opportunity and schedule its reminders.
export async function POST(req: Request) {
  const s0 = Date.now();
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const { db, user, profile, timezone } = auth;

  const { draft } = (await req.json().catch(() => ({}))) as { draft?: OpportunityDraft };
  if (!draft) return errorJson("Bad request.");

  const row = draftToRow(draft, timezone);
  const { data, error } = await db
    .from("opportunities")
    .insert({ ...row, user_id: user.id, status: "saved" })
    .select("id")
    .single();
  if (error) return errorJson("Couldn’t save it. Please try again.", 500);

  const plan = await rescheduleReminders(db, {
    opportunityId: data.id,
    userId: user.id,
    deadlineAt: row.deadline_at,
    timezone,
    active: profile?.reminders_enabled ?? true,
  });
  if (draft.logId) {
    await db.from("extraction_logs").update({ save_ms: Date.now() - s0 }).eq("id", draft.logId).eq("user_id", user.id);
  }
  return json({ id: data.id, closingToday: plan.closingToday, closed: plan.closed, reminders: plan.reminders.length });
}
