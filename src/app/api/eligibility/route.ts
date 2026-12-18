import { checkEligibility } from "@/lib/ai/eligibility";
import { errorJson, json, requireUser } from "@/lib/api";
import { GEMINI_MODEL } from "@/lib/gemini";
import { cleanEligibility } from "@/lib/opportunity-row";
import { overallFrom } from "@/lib/types";

export const maxDuration = 60;

// POST /api/eligibility — re-check edited rules against the current profile.
export async function POST(req: Request) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const { db, user, profile } = auth;
  const body = (await req.json().catch(() => ({}))) as { eligibility?: unknown };
  const items = cleanEligibility(body.eligibility);
  try {
    const res = await checkEligibility(items, profile);
    if (res.raw) await db.from("extraction_logs").insert({ user_id: user.id, input_type: "eligibility", model: GEMINI_MODEL, raw_response: res.raw });
    return json({ eligibility: res.items, overall: overallFrom(res.items) });
  } catch (e) {
    await db.from("extraction_logs").insert({ user_id: user.id, input_type: "eligibility", model: GEMINI_MODEL, error: e instanceof Error ? e.message : String(e) });
    return errorJson("We couldn’t check that just now. Please try again.", 502);
  }
}
