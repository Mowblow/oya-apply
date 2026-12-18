import { actionPage, tokenFrom } from "@/lib/action-page";
import { cancelReminders } from "@/lib/reminders/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function find(token: string | null) {
  if (!token || !/^[a-f0-9]{48}$/.test(token)) return null;
  const db = createAdminClient();
  const { data } = await db.from("profiles").select("id, reminders_enabled").eq("unsubscribe_token", token).maybeSingle();
  return data ? { db, profile: data } : null;
}

const expired = () =>
  actionPage({ title: "That link has expired", body: "You can turn reminders off in your profile.", link: { href: "/profile", label: "Open your profile" }, status: 404 });

// GET /api/unsubscribe?token=… — from the email footer. Works without signing in.
export async function GET(req: Request) {
  const token = await tokenFrom(req);
  const found = await find(token);
  if (!found) return expired();
  return actionPage({
    title: "Stop reminder emails?",
    body: "You won’t get any more deadline reminders. You can turn them back on in your profile.",
    form: { action: "/api/unsubscribe", token: token!, button: "Stop all reminders" },
    link: { href: "/tracker", label: "Keep my reminders" },
  });
}

// POST — the button above, or a mail app's one-click unsubscribe (RFC 8058).
export async function POST(req: Request) {
  const found = await find(await tokenFrom(req));
  if (!found) return expired();
  await found.db.from("profiles").update({ reminders_enabled: false }).eq("id", found.profile.id);
  await cancelReminders(found.db, { userId: found.profile.id });
  return actionPage({
    title: "You’re unsubscribed",
    body: "We won’t email you any more reminders. Turn them back on any time in your profile.",
    link: { href: "/profile", label: "Open your profile" },
  });
}
