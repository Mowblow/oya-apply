import "server-only";

import { ELIGIBILITY_CATEGORIES, NEED_TYPES, CATEGORIES } from "@/lib/types";
import { GEMINI_MODEL, getGemini } from "@/lib/gemini";

const str = { type: "string" };
const nullableStr = { type: ["string", "null"] };

export const extractionSchema = {
  type: "object",
  properties: {
    isOpportunity: { type: "boolean" },
    title: nullableStr,
    category: { type: "string", enum: [...CATEGORIES] },
    organisation: nullableStr,
    deadline: {
      type: "object",
      properties: {
        date: { ...nullableStr, description: "YYYY-MM-DD, copied from the input. null if not stated." },
        time: { ...nullableStr, description: "HH:mm 24-hour, only if the input states a time." },
        timezone: { ...nullableStr, description: "Timezone exactly as stated in the input (e.g. WAT, GMT+1), else null." },
        sourceText: { ...nullableStr, description: "The exact words the deadline was read from." },
        confidence: { type: "string", enum: ["high", "low", "none"] },
        reason: str,
      },
      required: ["date", "time", "timezone", "sourceText", "confidence", "reason"],
    },
    eventStart: {
      type: ["object", "null"],
      description: "Events only (conference, workshop, webinar, bootcamp, info session): when the event starts. null otherwise.",
      properties: {
        date: { ...nullableStr, description: "YYYY-MM-DD" },
        time: { ...nullableStr, description: "HH:mm 24-hour, only if stated." },
        timezone: { ...nullableStr, description: "As stated in the input, else null." },
        sourceText: nullableStr,
      },
      required: ["date", "time", "timezone", "sourceText"],
    },
    opensOn: { ...nullableStr, description: "YYYY-MM-DD the application opens, if stated." },
    otherDates: {
      type: "array",
      items: {
        type: "object",
        properties: { label: str, date: nullableStr, sourceText: str },
        required: ["label", "date", "sourceText"],
      },
    },
    benefits: { type: "array", items: str },
    eligibility: {
      type: "array",
      description: "Who can apply. One item per rule.",
      items: {
        type: "object",
        properties: {
          criterion: str,
          category: { type: "string", enum: [...ELIGIBILITY_CATEGORIES] },
          quote: { type: "string", description: "Exact words from the post." },
        },
        required: ["criterion", "category", "quote"],
      },
    },
    whatYouNeed: {
      type: "array",
      description: "What the applicant must submit or do. One item per document, essay, form, etc.",
      items: {
        type: "object",
        properties: {
          item: str,
          type: { type: "string", enum: [...NEED_TYPES] },
          details: { type: "string", description: "For essays: topic/question, word limit, format, language, how to submit. Else any specifics, or empty." },
          quote: { type: "string", description: "Exact words from the post." },
        },
        required: ["item", "type", "details", "quote"],
      },
    },
    howToApply: { type: "array", items: str, description: "The application steps, in order." },
    applicationUrl: nullableStr,
    missing: { type: "array", items: str },
  },
  required: [
    "isOpportunity", "title", "category", "organisation", "deadline", "eventStart", "opensOn", "otherDates", "benefits",
    "eligibility", "whatYouNeed", "howToApply", "applicationUrl", "missing",
  ],
} as const;

export type Extraction = {
  isOpportunity: boolean;
  title: string | null;
  category: (typeof CATEGORIES)[number];
  organisation: string | null;
  deadline: {
    date: string | null;
    time: string | null;
    timezone: string | null;
    sourceText: string | null;
    confidence: "high" | "low" | "none";
    reason: string;
  };
  eventStart: { date: string | null; time: string | null; timezone: string | null; sourceText: string | null } | null;
  opensOn: string | null;
  otherDates: { label: string; date: string | null; sourceText: string }[];
  benefits: string[];
  eligibility: { criterion: string; category: (typeof ELIGIBILITY_CATEGORIES)[number]; quote: string }[];
  whatYouNeed: { item: string; type: (typeof NEED_TYPES)[number]; details: string; quote: string }[];
  howToApply: string[];
  applicationUrl: string | null;
  missing: string[];
};

const RULES = `You extract details of a scholarship, internship, job, grant, fellowship or event from a post a student found (often a WhatsApp message, a web page or screenshots).

Rules:
- Read the WHOLE input before answering.
- Copy facts only from the input. Never invent anything. If something is not stated, use null and add its name to "missing".
- The deadline is the last day to apply. Opening dates, interview dates, test dates and results dates go in otherDates, never in deadline.
- deadline.confidence:
  - "high": a full closing date AND time are stated (day, month, year, time), with nothing you had to work out.
  - "low": any of these: the deadline was extended; the year is missing (use the next occurrence after today); the time is missing; it is a relative date ("this Friday", "next week", "in 2 weeks"; resolve it from today's date below); dates conflict; or you had to work anything out.
  - "none": rolling, ongoing, "until filled", or no deadline at all. Then date is null.
- Put the deadline time only if the input states one. Put the timezone only if the input states one; never guess it.
- deadline.sourceText: the exact words you read the deadline from. deadline.reason: one short sentence on how you read it.
- eligibility = who can apply (nationality, residence, level, field of study, age, gender, institution, grades, other). One item per rule, with the exact quote.
- whatYouNeed = what to submit or do. List EVERY document separately (transcript, admission letter, ID, CV, passport photo, recommendation letter, etc.). For an essay, put in details: the topic or question, word limit, format, language and how to submit it. Never summarise requirements away.
- howToApply = the steps in order, as stated.
- benefits = what the applicant gets (money, mentorship, training, etc.), one item each.
- Events (conferences, workshops, webinars, bootcamps, summits, info sessions) have category "event". For an event, eventStart is when it starts and deadline is the REGISTRATION deadline (null with confidence "none" if there isn't one). Never use the event date as the deadline.
- If the input is not an opportunity or event someone can apply or register for, set isOpportunity to false.`;

export type ExtractInput =
  | { kind: "text"; text: string }
  | { kind: "images"; images: { mimeType: string; data: string }[] };

export async function extractOpportunity(input: ExtractInput, ctx: { today: string; timezone: string }) {
  const header = `Today is ${ctx.today}. The user's timezone is ${ctx.timezone}.`;
  const parts =
    input.kind === "text"
      ? [{ text: `${header}\n\nINPUT:\n"""\n${input.text}\n"""` }]
      : [
          { text: `${header}\n\nINPUT: the following ${input.images.length} screenshot(s) of the same post.` },
          ...input.images.map((img) => ({ inlineData: { mimeType: img.mimeType, data: img.data } })),
        ];

  const res = await getGemini().models.generateContent({
    model: GEMINI_MODEL,
    contents: [{ role: "user", parts }],
    config: {
      systemInstruction: RULES,
      temperature: 0,
      responseMimeType: "application/json",
      responseJsonSchema: extractionSchema,
    },
  });
  const raw = res.text ?? "";
  return { raw, data: JSON.parse(raw) as Extraction, model: GEMINI_MODEL };
}
