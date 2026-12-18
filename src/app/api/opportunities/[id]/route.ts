import { errorJson, json, requireUser } from "@/lib/api";
import { cleanNeeds, draftToRow } from "@/lib/opportunity-row";
import { cancelReminders, rescheduleReminders } from "@/lib/reminders/server";
import type { OpportunityDraft, OpportunityRow } from "@/lib/types";

type Patch =
  | { draft: OpportunityDraft }
  | { whatYouNeed: unknown }
  | { status: "applied" | "saved" };

// PATCH /api/opportunities/:id — edit, tick the checklist, or mark applied / undo.
export async function PATCH(req: Request, ctx: RouteContext<"/api/opportunities/[id]">) {
  const { id } = await ctx.params;
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const { db, user, profile, timezone } = auth;

  const { data: current } = await db.from("opportunities").select("*").eq("id", id).maybeSingle<OpportunityRow>();
  if (!current) return errorJson("Not found.", 404);
  const body = (await req.json().catch(() => ({}))) as Patch;
  const remindersOn = profile?.reminders_enabled ?? true;

  if ("whatYouNeed" in body) {
    const what_you_need = cleanNeeds(body.whatYouNeed);
    const { error } = await db.from("opportunities").update({ what_you_need }).eq("id", id);
    return error ? errorJson("Couldn’t save that tick.", 500) : json({ ok: true });
  }

  if ("status" in body) {
    if (body.status === "applied") {
      const { error } = await db
        .from("opportunities")
        .update({ status: "applied", applied_at: new Date().toISOString() })
        .eq("id", id);
      if (error) return errorJson("Couldn’t update it.", 500);
      await cancelReminders(db, { opportunityId: id });
      return json({ ok: true });
    }
    // Undo: back to saved, reminders rebuilt from now.
    const { error } = await db.from("opportunities").update({ status: "saved", applied_at: null }).eq("id", id);
    if (error) return errorJson("Couldn’t update it.", 500);
    const plan = await rescheduleReminders(db, {
      opportunityId: id, userId: user.id, deadlineAt: current.deadline_at, timezone, active: remindersOn,
    });
    return json({ ok: true, reminders: plan.reminders.length });
  }

  if ("draft" in body) {
    const row = draftToRow(body.draft, timezone);
    // Editing a post we're still reading: the user's version wins, so stop the retry.
    const wasReading = current.status === "reading";
    const { error } = await db
      .from("opportunities")
      .update(wasReading ? { ...row, status: "saved", read_input: null, read_error: null } : row)
      .eq("id", id);
    if (error) return errorJson("Couldn’t save your changes.", 500);
    let plan = null;
    if (wasReading || row.deadline_at !== current.deadline_at) {
      // Changing the deadline deletes unsent reminders and writes new ones.
      plan = await rescheduleReminders(db, {
        opportunityId: id, userId: user.id, deadlineAt: row.deadline_at, timezone,
        active: remindersOn && (wasReading || current.status === "saved"),
      });
    }
    return json({ ok: true, closingToday: plan?.closingToday ?? false });
  }

  return errorJson("Bad request.");
}

// DELETE /api/opportunities/:id — cancel unsent reminders, then delete.
export async function DELETE(_req: Request, ctx: RouteContext<"/api/opportunities/[id]">) {
  const { id } = await ctx.params;
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  await cancelReminders(auth.db, { opportunityId: id });
  const { error } = await auth.db.from("opportunities").delete().eq("id", id);
  return error ? errorJson("Couldn’t delete it.", 500) : json({ ok: true });
}
