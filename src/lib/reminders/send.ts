import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { DateTime } from "luxon";
import { renderReminderEmail, type ReminderEmailItem } from "@/emails/reminder";
import { appUrl } from "@/lib/app-url";
import { closingLabel, timeLeft, zoneLabel } from "@/lib/dates";
import { sendMail } from "@/lib/mailer";
import { firstName, type OpportunityRow, type ProfileRow } from "@/lib/types";

type ReminderRow = {
  id: string;
  user_id: string;
  opportunity_id: string;
  kind: string;
  send_at: string;
  action_token: string;
};

/** Build one email for a user covering the given reminders (soonest deadline first). */
export async function buildReminderEmail(db: SupabaseClient, profile: ProfileRow, reminders: ReminderRow[], origin?: string) {
  const base = appUrl(origin);
  const oppIds = [...new Set(reminders.map((r) => r.opportunity_id))];
  const { data: opps, error } = await db.from("opportunities").select("*").in("id", oppIds);
  if (error) throw error;

  // Which opportunities have already had a reminder email (later emails list only unticked items).
  const { data: sentBefore } = await db
    .from("reminders")
    .select("opportunity_id")
    .in("opportunity_id", oppIds)
    .not("sent_at", "is", null);
  const hadEmail = new Set((sentBefore ?? []).map((r) => r.opportunity_id));

  const byOpp = new Map((opps as OpportunityRow[]).map((o) => [o.id, o]));
  const items: (ReminderEmailItem & { deadline: string })[] = [];
  for (const id of oppIds) {
    const o = byOpp.get(id);
    if (!o?.deadline_at) continue;
    const left = timeLeft(o.deadline_at);
    if (!left || left.closed) continue;
    const token = reminders.find((r) => r.opportunity_id === id)!.action_token;
    const first = !hadEmail.has(id);
    const needs = (o.what_you_need ?? []).filter((n) => first || !n.done).map((n) => (n.details ? `${n.item}: ${n.details}` : n.item));
    items.push({
      deadline: o.deadline_at,
      title: o.title,
      closesLabel: `${closingLabel(o.deadline_at, profile.timezone)} (${zoneLabel(profile.timezone)})`,
      timeLeft: left.phrase,
      benefit: o.benefits?.[0] ?? null,
      needsHeading: first ? "What you need" : "Still to do",
      needs,
      applyUrl: o.application_url,
      appliedUrl: `${base}/api/applied?token=${token}`,
    });
  }
  items.sort((a, b) => a.deadline.localeCompare(b.deadline));
  if (!items.length) return null;

  const unsubscribeUrl = `${base}/api/unsubscribe?token=${profile.unsubscribe_token}`;
  const email = renderReminderEmail({
    firstName: firstName(profile.full_name),
    items,
    unsubscribeUrl,
    settingsUrl: `${base}/profile`,
    appUrl: base,
  });
  return { ...email, unsubscribeUrl };
}

export type SendSummary = { claimed: number; emailsSent: number; remindersSent: number; deferred: number; failed: number; errors: string[] };

/** Called by the cron: claims due reminders atomically, sends one email per user, marks them sent. */
export async function sendDueReminders(db: SupabaseClient): Promise<SendSummary> {
  const summary: SendSummary = { claimed: 0, emailsSent: 0, remindersSent: 0, deferred: 0, failed: 0, errors: [] };
  const { data, error } = await db.rpc("claim_due_reminders", { max_rows: 200 });
  if (error) throw error;
  const claimed = (data ?? []) as ReminderRow[];
  summary.claimed = claimed.length;

  const byUser = new Map<string, ReminderRow[]>();
  for (const r of claimed) byUser.set(r.user_id, [...(byUser.get(r.user_id) ?? []), r]);

  const release = (ids: string[]) => db.from("reminders").update({ claimed_at: null }).in("id", ids);

  for (const [userId, rems] of byUser) {
    const ids = rems.map((r) => r.id);
    try {
      const { data: profile, error: pErr } = await db.from("profiles").select("*").eq("id", userId).single<ProfileRow>();
      if (pErr || !profile) throw pErr ?? new Error("profile missing");

      // Never more than one email per user per (local) day.
      const today = DateTime.now().setZone(profile.timezone).toISODate();
      if (profile.last_reminder_email_on === today) {
        await release(ids);
        summary.deferred += ids.length;
        continue;
      }

      const email = await buildReminderEmail(db, profile, rems);
      if (email) {
        await sendMail({
          to: profile.email,
          subject: email.subject,
          html: email.html,
          text: email.text,
          headers: {
            "List-Unsubscribe": `<${email.unsubscribeUrl}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
        });
        summary.emailsSent += 1;
        await db.from("profiles").update({ last_reminder_email_on: today }).eq("id", userId);
      }
      const now = new Date().toISOString();
      const { error: uErr } = await db.from("reminders").update({ sent_at: now, claimed_at: null }).in("id", ids);
      if (uErr) throw uErr;
      summary.remindersSent += ids.length;
    } catch (e) {
      summary.failed += ids.length;
      summary.errors.push(`${userId}: ${e instanceof Error ? e.message : String(e)}`);
      await release(ids);
    }
  }
  return summary;
}
