import { errorJson, json, requireUser } from "@/lib/api";
import { resolveZone } from "@/lib/dates";
import { cancelReminders, rescheduleReminders } from "@/lib/reminders/server";

const s = (v: unknown, max = 200) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);

// PATCH /api/profile — update profile fields and reminder settings.
export async function PATCH(req: Request) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const { db, user, profile } = auth;
  if (!profile) return errorJson("Finish signing up first.");
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  const cgpa = b.cgpa === "" || b.cgpa == null ? null : Number(b.cgpa);
  const year = b.graduationYear === "" || b.graduationYear == null ? null : Number(b.graduationYear);
  if (cgpa !== null && (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10)) return errorJson("CGPA should be a number like 3.5 or 4.2.");
  if (year !== null && (!Number.isInteger(year) || year < 1990 || year > 2100)) return errorJson("Graduation year should be like 2027.");

  const update = {
    full_name: s(b.fullName) ?? profile.full_name,
    timezone: resolveZone(s(b.timezone, 64), profile.timezone),
    reminders_enabled: typeof b.remindersEnabled === "boolean" ? b.remindersEnabled : profile.reminders_enabled,
    nationality: s(b.nationality),
    education_level: s(b.educationLevel),
    institution: s(b.institution),
    course: s(b.course),
    level: s(b.level),
    cgpa,
    graduation_year: year,
  };
  const { error } = await db.from("profiles").update(update).eq("id", user.id);
  if (error) return errorJson("Couldn’t save your profile.", 500);

  // Turning reminders off cancels unsent ones; on (or a new timezone) rebuilds them.
  if (!update.reminders_enabled && profile.reminders_enabled) {
    await cancelReminders(db, { userId: user.id });
  } else if (update.reminders_enabled && (!profile.reminders_enabled || update.timezone !== profile.timezone)) {
    const { data: opps } = await db.from("opportunities").select("id, deadline_at").eq("status", "saved");
    for (const o of opps ?? []) {
      await rescheduleReminders(db, { opportunityId: o.id, userId: user.id, deadlineAt: o.deadline_at, timezone: update.timezone, active: true });
    }
  }
  return json({ ok: true });
}
