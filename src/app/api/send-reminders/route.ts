import { timingSafeEqual } from "node:crypto";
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
export async function POST(req: Request) {
  if (!authorized(req)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const summary = await sendDueReminders(createAdminClient());
    return Response.json({ ok: summary.failed === 0, ...summary });
  } catch (e) {
    return Response.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
