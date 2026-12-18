import { errorJson, json, requireUser } from "@/lib/api";
import { sendTestEmail } from "@/lib/test-email";
import { firstName } from "@/lib/types";

// POST /api/test-email — "Send it again" on the email setup screen.
export async function POST() {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  if (!auth.profile) return errorJson("Finish signing up first.");
  try {
    await sendTestEmail(auth.profile.email, firstName(auth.profile.full_name));
  } catch {
    return errorJson("The email didn’t send. Please try again in a minute.", 502);
  }
  return json({ ok: true, to: auth.profile.email });
}
