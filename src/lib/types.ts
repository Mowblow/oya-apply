// Shared types for opportunities, extraction and eligibility. Safe to import from client code.

export const CATEGORIES = ["scholarship", "internship", "job", "grant", "fellowship", "event", "other"] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABEL: Record<Category, string> = {
  scholarship: "Scholarship",
  internship: "Internship",
  job: "Job",
  grant: "Grant",
  fellowship: "Fellowship",
  event: "Event",
  other: "Other",
};

export type Confidence = "high" | "low" | "none";
export type SourceType = "text" | "link" | "screenshot";
export type Status = "reading" | "saved" | "applied" | "closed";

export const ELIGIBILITY_CATEGORIES = [
  "field_of_study", "level", "nationality", "residence", "age", "gender", "institution", "grade", "other",
] as const;
export type EligibilityCategory = (typeof ELIGIBILITY_CATEGORIES)[number];

export const NEED_TYPES = ["document", "essay", "form", "reference", "fee", "interview", "other"] as const;
export type NeedType = (typeof NEED_TYPES)[number];

export type EligibilityResult = "meets" | "does_not_meet" | "unsure";

export type EligibilityItem = {
  criterion: string;
  category: EligibilityCategory;
  quote: string;
  result?: EligibilityResult;
  reason?: string;
  profileField?: string | null;
};

export type NeedItem = {
  id: string;
  item: string;
  type: NeedType;
  details: string;
  quote: string;
  done: boolean;
};

export type OtherDate = { label: string; date: string | null; sourceText: string };

export type Overall = "qualify" | "check" | "not_qualify" | "no_rules";

export const OVERALL_LABEL: Record<Overall, string> = {
  qualify: "You qualify",
  check: "Check these",
  not_qualify: "You don’t qualify",
  no_rules: "No eligibility rules found",
};

/** What the Confirm/Edit form works with (camelCase). */
export type OpportunityDraft = {
  title: string;
  category: Category;
  organisation: string;
  /** Deadline as entered/extracted, in the user's timezone. */
  deadlineDate: string | null; // yyyy-MM-dd
  deadlineTime: string | null; // HH:mm (null = 23:59)
  deadlineTimezone: string; // IANA
  deadlineAt: string | null; // ISO UTC, computed on the server
  deadlineSourceText: string;
  deadlineConfidence: Confidence;
  deadlineReason: string;
  opensAt: string | null;
  otherDates: OtherDate[];
  benefits: string[];
  eligibility: EligibilityItem[];
  eligibilityOverall: Overall;
  whatYouNeed: NeedItem[];
  howToApply: string[];
  applicationUrl: string;
  sourceType: SourceType;
  rawInput: string;
  missing: string[];
  /** Events only: when it starts, in deadlineTimezone. */
  eventDate: string | null;
  eventTime: string | null;
  /** extraction_logs row for this read, so the save time can be logged. */
  logId?: string | null;
};

/** A row from public.opportunities. */
export type OpportunityRow = {
  id: string;
  user_id: string;
  title: string;
  category: Category;
  organisation: string | null;
  deadline_at: string | null;
  deadline_source_text: string | null;
  deadline_confidence: Confidence;
  opens_at: string | null;
  other_dates: OtherDate[];
  benefits: string[];
  eligibility: EligibilityItem[];
  eligibility_overall: Overall | null;
  what_you_need: NeedItem[];
  how_to_apply: string[];
  application_url: string | null;
  source_type: SourceType;
  raw_input: string | null;
  status: Status;
  applied_at: string | null;
  created_at: string;
  event_starts_at: string | null;
  needs_review: boolean;
  read_error: string | null;
};

export type ProfileRow = {
  id: string;
  full_name: string;
  email: string;
  timezone: string;
  reminders_enabled: boolean;
  nationality: string | null;
  education_level: string | null;
  institution: string | null;
  course: string | null;
  level: string | null;
  cgpa: number | null;
  graduation_year: number | null;
  unsubscribe_token: string;
  last_reminder_email_on: string | null;
  first_name: string;
  onboarded: boolean;
  theme: "system" | "light" | "dark";
  is_admin: boolean;
};

export function firstName(fullName: string | null | undefined) {
  return (fullName ?? "").trim().split(/\s+/)[0] || "there";
}

/** The name to greet someone by: their first name, else the first word of their full name. */
export function greetName(p: { first_name?: string | null; full_name?: string | null } | null | undefined) {
  return p?.first_name?.trim() || firstName(p?.full_name);
}

/** Overall result is decided in code, never by the model. */
export function overallFrom(items: EligibilityItem[]): Overall {
  if (!items.length) return "no_rules";
  if (items.some((i) => i.result === "does_not_meet")) return "not_qualify";
  if (items.some((i) => i.result !== "meets")) return "check";
  return "qualify";
}
