// Static sample data for the screens. Replaced by Supabase data in later prompts.

export type OpportunityType = "Scholarship" | "Internship" | "Job" | "Grant" | "Other";

export type Urgency = "urgent" | "soon" | "later" | "unknown" | "applied";

export type Requirement = {
  text: string;
  status: "match" | "unsure" | "no";
  note: string;
};

export type Opportunity = {
  id: string;
  name: string;
  type: OpportunityType;
  /** Display-ready strings for now; real dates come with the database. */
  daysLeft: number | null;
  closesLabel: string; // "closes Thu 17 Dec"
  closesFull: string; // "Thu 17 Dec, 11:59pm"
  urgency: Urgency;
  when: "week" | "later";
  benefit: string;
  source: string; // "saved from WhatsApp on 14 Dec"
  nextReminder: string;
  applyUrl: string;
  applied: boolean;
  requirements: Requirement[];
};

export const sampleUser = { firstName: "Ola", initial: "O" };

export const sampleOpportunities: Opportunity[] = [
  {
    id: "bright-futures",
    name: "Bright Futures Undergraduate Scholarship",
    type: "Scholarship",
    daysLeft: 2,
    closesLabel: "closes Thu 17 Dec",
    closesFull: "Thu 17 Dec, 11:59pm",
    urgency: "urgent",
    when: "week",
    benefit: "₦500,000 a year towards tuition, plus mentorship.",
    source: "saved from WhatsApp on 14 Dec",
    nextReminder: "Wed 16 Dec, 9am, by email",
    applyUrl: "https://brightfutures.example/apply",
    applied: false,
    requirements: [
      { text: "Nigerian undergraduate", status: "match", note: "Matches your profile" },
      { text: "200 to 400 level", status: "match", note: "Matches: you’re in 400 level" },
      { text: "CGPA of 3.5 or higher", status: "unsure", note: "Not sure: your profile has no CGPA" },
    ],
  },
  {
    id: "backend-internship",
    name: "Backend Engineering Internship",
    type: "Internship",
    daysLeft: 6,
    closesLabel: "closes Mon 21 Dec",
    closesFull: "Mon 21 Dec, 11:59pm",
    urgency: "soon",
    when: "later",
    benefit: "Paid 12-week internship with a backend team.",
    source: "pasted on 12 Dec",
    nextReminder: "Mon 14 Dec, 9am, by email",
    applyUrl: "https://example.com/internship",
    applied: false,
    requirements: [],
  },
  {
    id: "graduate-trainee",
    name: "Graduate Trainee Programme 2027",
    type: "Job",
    daysLeft: 19,
    closesLabel: "closes Sun 3 Jan",
    closesFull: "Sun 3 Jan, 11:59pm",
    urgency: "later",
    when: "later",
    benefit: "Two-year rotational programme across departments.",
    source: "saved from a link on 10 Dec",
    nextReminder: "Sun 27 Dec, 9am, by email",
    applyUrl: "https://example.com/trainee",
    applied: false,
    requirements: [],
  },
  {
    id: "women-in-tech",
    name: "Women in Tech Seed Grant",
    type: "Grant",
    daysLeft: null,
    closesLabel: "no deadline found yet",
    closesFull: "No deadline found yet",
    urgency: "unknown",
    when: "later",
    benefit: "Seed funding for early-stage tech projects.",
    source: "saved from a screenshot on 9 Dec",
    nextReminder: "None until you add a deadline",
    applyUrl: "https://example.com/grant",
    applied: false,
    requirements: [],
  },
  {
    id: "data-fellowship",
    name: "Data Science Fellowship",
    type: "Other",
    daysLeft: null,
    closesLabel: "applied on 2 Dec",
    closesFull: "Closed Fri 4 Dec",
    urgency: "applied",
    when: "later",
    benefit: "Six-month part-time fellowship with mentoring.",
    source: "pasted on 28 Nov",
    nextReminder: "None. This one’s done.",
    applyUrl: "https://example.com/fellowship",
    applied: true,
    requirements: [],
  },
];

export function getOpportunity(id: string) {
  return sampleOpportunities.find((o) => o.id === id);
}

export const sampleSharedPost = `*BRIGHT FUTURES UNDERGRADUATE SCHOLARSHIP 2026/27*

Applications are now open for Nigerian undergraduates in 200–400 level with a minimum CGPA of 3.5.

Benefits: ₦500,000 yearly tuition support + mentorship.

Portal opens 1st December. Deadline: 17th December 2026.

Apply here: brightfutures.example/apply`;
