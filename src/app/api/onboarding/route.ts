import { errorJson, json, requireUser } from "@/lib/api";
import { cleanText, cleanZone, qualifyColumns } from "@/lib/profile-update";
import { sendTestEmail } from "@/lib/test-email";

// POST /api/onboarding — "About you". Saves names, timezone and (optionally) the qualify fields,
// marks the profile onboarded and sends the test email for the next screen.
export async function POST(req: Request) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const { db, user, profile } = auth;
  if (!profile) return errorJson("Please sign in again.", 401);
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  const fullName = cleanText(b.fullName);
  const firstName = cleanText(b.firstName, 80);
  if (!fullName || !firstName) return errorJson("Add your full name and first name to continue.");

  let extra = {};
  if (b.qualify && typeof b.qualify === "object") {
    const q = qualifyColumns(b.qualify as Record<string, unknown>);
    if ("error" in q) return errorJson(q.error!);
    extra = q.columns;
  }

  const { error } = await db
    .from("profiles")
    .update({ full_name: fullName, first_name: firstName, timezone: cleanZone(b.timezone, profile.timezone), onboarded: true, ...extra })
    .eq("id", user.id);
  if (error) return errorJson("Couldn’t save. Please try again.", 500);

  try {
    await sendTestEmail(profile.email, firstName);
  } catch {
    // The setup screen has "Send it again".
  }
  return json({ ok: true });
}
