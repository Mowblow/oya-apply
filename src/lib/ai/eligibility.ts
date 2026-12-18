import "server-only";

import { GEMINI_MODEL, getGemini } from "@/lib/gemini";
import type { EligibilityItem, ProfileRow } from "@/lib/types";

const schema = {
  type: "object",
  properties: {
    results: {
      type: "array",
      items: {
        type: "object",
        properties: {
          index: { type: "integer" },
          result: { type: "string", enum: ["meets", "does_not_meet", "unsure"] },
          reason: { type: "string", description: "Quote the post and name the profile field used." },
          profileField: { type: ["string", "null"] },
        },
        required: ["index", "result", "reason", "profileField"],
      },
    },
  },
  required: ["results"],
} as const;

const RULES = `You check a student's profile against each eligibility rule of an opportunity, one rule at a time.

For each rule return result and reason:
- "meets" ONLY when the profile clearly satisfies the rule.
- An empty or missing profile field means "unsure". Never assume.
- Field restrictions ("law students only", "STEM students", "engineering students") are "does_not_meet" when the profile course is in a different field. Never stretch a field to fit.
- "Fresh students", "first year" or "100 level" mean year 1 only. "Final year" means the last year of the course (unsure if the course length isn't known). Compare with the profile level.
- Grade rules: compare the number; if the scale differs or is unclear, "unsure".
- reason: one or two short sentences. Quote the post's words and name the profile field you used, e.g. 'The post says "200–400 level"; your level is 400 level.'
- Do NOT give an overall verdict.`;

const PROFILE_FIELDS = [
  "nationality", "education_level", "institution", "course", "level", "cgpa", "graduation_year",
] as const;

export async function checkEligibility(items: EligibilityItem[], profile: Partial<ProfileRow> | null) {
  if (!items.length) return { items, raw: "" };
  const profileText = PROFILE_FIELDS.map((f) => `${f}: ${profile?.[f] ?? "(empty)"}`).join("\n");
  const rulesText = items.map((it, i) => `${i}. ${it.criterion} — post says: "${it.quote}" [${it.category}]`).join("\n");

  const res = await getGemini().models.generateContent({
    model: GEMINI_MODEL,
    contents: [{ role: "user", parts: [{ text: `PROFILE:\n${profileText}\n\nRULES:\n${rulesText}` }] }],
    config: { systemInstruction: RULES, temperature: 0, responseMimeType: "application/json", responseJsonSchema: schema },
  });
  const raw = res.text ?? "";
  const parsed = JSON.parse(raw) as { results: { index: number; result: EligibilityItem["result"]; reason: string; profileField: string | null }[] };
  const byIndex = new Map(parsed.results.map((r) => [r.index, r]));
  return {
    raw,
    items: items.map((it, i) => {
      const r = byIndex.get(i);
      return r
        ? { ...it, result: r.result, reason: r.reason, profileField: r.profileField }
        : { ...it, result: "unsure" as const, reason: "We couldn’t check this one.", profileField: null };
    }),
  };
}
