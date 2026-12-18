import { actionPage, tokenFrom } from "@/lib/action-page";
import { cancelReminders } from "@/lib/reminders/server";
import { createAdminClient } from "@/lib/supabase/admin";

const notFound = () =>
  actionPage({ title: "That link has expired", body: "Open Oya Apply to update this opportunity.", link: { href: "/tracker", label: "Open Oya Apply" }, status: 404 });

async function find(token: string | null) {
  if (!token || !/^[a-f0-9]{48}$/.test(token)) return null;
  const db = createAdminClient();
  const { data } = await db
    .from("reminders")
    .select("opportunity_id, opportunities(id, title, status)")
    .eq("action_token", token)
    .maybeSingle();
  const opp = data?.opportunities as unknown as { id: string; title: string; status: string } | null;
  return opp ? { db, opp } : null;
}

// GET /api/applied?token=… — from the reminder email. Works without signing in.
export async function GET(req: Request) {
  const token = await tokenFrom(req);
  const found = await find(token);
  if (!found) return notFound();
  if (found.opp.status === "applied") {
    return actionPage({ title: "You applied. Well done.", body: `We’ve already stopped the reminders for ${found.opp.title}.`, link: { href: `/opportunities/${found.opp.id}`, label: "Open in Oya Apply" } });
  }
  return actionPage({
    title: "Did you apply?",
    body: `Tap below and we’ll stop the reminders for ${found.opp.title}.`,
    form: { action: "/api/applied", token: token!, button: "Yes, I’ve applied" },
  });
}

export async function POST(req: Request) {
  const found = await find(await tokenFrom(req));
  if (!found) return notFound();
  const { db, opp } = found;
  if (opp.status !== "applied") {
    await db.from("opportunities").update({ status: "applied", applied_at: new Date().toISOString() }).eq("id", opp.id);
    await cancelReminders(db, { opportunityId: opp.id });
  }
  return actionPage({
    title: "You applied. Well done.",
    body: `We’ve stopped the reminders for ${opp.title}.`,
    link: { href: `/opportunities/${opp.id}`, label: "Open in Oya Apply" },
  });
}
