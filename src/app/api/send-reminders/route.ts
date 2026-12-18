import { timingSafeEqual } from "node:crypto";
import { retryPendingReads } from "@/lib/read/retry";
import { sendDueReminders } from "@/lib/reminders/send";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 60;

function authorized(req: Request) {
  const secret = process.env.CRON_SECRET;
  const given = req.headers.get("x-cron-secret");
  if (!secret || !given) return false;
  const a = Buffer.from(secret);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}

// POST /api/send-reminders — called by the external cron. Header: x-cron-secret: <CRON_SECRET>.
// Sends due reminders, then finishes posts that were saved while Gemini was busy.
export async function POST(req: Request) {
  if (!authorized(req)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const db = createAdminClient();
  const errMsg = (e: unknown) => (e instanceof Error ? e.message : String(e));
  let reminders, reads;
  try {
    reminders = await sendDueReminders(db);
  } catch (e) {
    reminders = { error: errMsg(e) };
  }
  try {
    reads = await retryPendingReads(db);
  } catch (e) {
    reads = { error: errMsg(e) };
  }
  const ok = !("error" in reminders) && reminders.failed === 0 && !("error" in reads);
  return Response.json({ ok, ...reminders, reads }, { status: "error" in reminders ? 500 : 200 });
}
