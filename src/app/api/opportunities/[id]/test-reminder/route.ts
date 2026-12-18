import { errorJson, json, requireUser } from "@/lib/api";
import { sendMail } from "@/lib/mailer";
import { buildReminderEmail } from "@/lib/reminders/send";

// POST /api/opportunities/:id/test-reminder — email this opportunity's next reminder now.
// It is a preview: the scheduled reminder still goes out at its normal time.
export async function POST(req: Request, ctx: RouteContext<"/api/opportunities/[id]/test-reminder">) {
  const { id } = await ctx.params;
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const { db, profile } = auth;
  if (!profile) return errorJson("Finish signing up first.", 400);

  const { data: next } = await db
    .from("reminders")
    .select("id, user_id, opportunity_id, kind, send_at, action_token")
    .eq("opportunity_id", id)
    .is("sent_at", null)
    .is("cancelled_at", null)
    .order("send_at")
    .limit(1)
    .maybeSingle();
  if (!next) return errorJson("There’s no reminder left to send for this one.", 404);

  const email = await buildReminderEmail(db, profile, [next], new URL(req.url).origin);
  if (!email) return errorJson("This one has already closed.", 400);
  try {
    await sendMail({ to: profile.email, subject: `[Test] ${email.subject}`, html: email.html, text: email.text });
  } catch {
    return errorJson("The email didn’t send. Check the Gmail settings.", 502);
  }
  return json({ ok: true, to: profile.email });
}
