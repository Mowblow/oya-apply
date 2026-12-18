import { errorJson, json, requireUser } from "@/lib/api";
import { cleanText, cleanZone, qualifyColumns } from "@/lib/profile-update";
import { cancelReminders, rescheduleReminders } from "@/lib/reminders/server";

// PATCH /api/profile — any subset of: fullName, firstName, timezone, remindersEnabled, theme, qualify.
export async function PATCH(req: Request) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const { db, user, profile } = auth;
  if (!profile) return errorJson("Finish signing up first.");
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  const update: Record<string, unknown> = {};
  if ("fullName" in b) update.full_name = cleanText(b.fullName) ?? profile.full_name;
  if ("firstName" in b) update.first_name = cleanText(b.firstName, 80) ?? profile.first_name;
  if ("timezone" in b) update.timezone = cleanZone(b.timezone, profile.timezone);
  if (typeof b.remindersEnabled === "boolean") update.reminders_enabled = b.remindersEnabled;
  if (b.theme === "system" || b.theme === "light" || b.theme === "dark") update.theme = b.theme;
  if (b.qualify && typeof b.qualify === "object") {
    const q = qualifyColumns(b.qualify as Record<string, unknown>);
    if ("error" in q) return errorJson(q.error!);
    Object.assign(update, q.columns);
  }
  if (!Object.keys(update).length) return json({ ok: true });

  const { error } = await db.from("profiles").update(update).eq("id", user.id);
  if (error) return errorJson("Couldn’t save your profile.", 500);

  // Turning reminders off cancels unsent ones; on (or a new timezone) rebuilds them.
  const remindersOn = (update.reminders_enabled as boolean | undefined) ?? profile.reminders_enabled;
  const tz = (update.timezone as string | undefined) ?? profile.timezone;
  if (!remindersOn && profile.reminders_enabled) {
    await cancelReminders(db, { userId: user.id });
  } else if (remindersOn && (!profile.reminders_enabled || tz !== profile.timezone)) {
    const { data: opps } = await db.from("opportunities").select("id, deadline_at").eq("status", "saved");
    for (const o of opps ?? []) {
      await rescheduleReminders(db, { opportunityId: o.id, userId: user.id, deadlineAt: o.deadline_at, timezone: tz, active: true });
    }
  }
  return json({ ok: true });
}
