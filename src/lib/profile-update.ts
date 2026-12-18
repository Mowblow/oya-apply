import "server-only";

import { resolveZone } from "@/lib/dates";

const s = (v: unknown, max = 200) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);

/** Validate the optional qualify fields. Returns the DB columns or an error message. */
export function qualifyColumns(q: Record<string, unknown>) {
  const cgpa = q.cgpa === "" || q.cgpa == null ? null : Number(q.cgpa);
  const year = q.graduationYear === "" || q.graduationYear == null ? null : Number(q.graduationYear);
  if (cgpa !== null && (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10)) return { error: "CGPA should be a number like 3.5 or 4.2." };
  if (year !== null && (!Number.isInteger(year) || year < 1990 || year > 2100)) return { error: "Graduation year should be like 2027." };
  return {
    columns: {
      nationality: s(q.nationality),
      education_level: s(q.educationLevel),
      institution: s(q.institution),
      course: s(q.course),
      level: s(q.level),
      cgpa,
      graduation_year: year,
    },
  };
}

export const cleanText = s;
export const cleanZone = (tz: unknown, fallback: string) => resolveZone(s(tz, 64), fallback);
