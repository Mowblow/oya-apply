// The optional "Help us check if you qualify" fields, shared by onboarding and Profile.
export const QUALIFY_FIELDS = [
  { key: "nationality", label: "Nationality", hint: "e.g. Nigerian" },
  { key: "educationLevel", label: "Education level", hint: "e.g. Undergraduate, Postgraduate" },
  { key: "institution", label: "School", hint: "e.g. University of Lagos" },
  { key: "course", label: "Course", hint: "e.g. Computer Science" },
  { key: "level", label: "Level or year", hint: "e.g. 400 level" },
  { key: "cgpa", label: "CGPA", hint: "e.g. 4.2 (out of 5)", mode: "decimal" },
  { key: "graduationYear", label: "Graduation year", hint: "e.g. 2027", mode: "numeric" },
] as const;

export type QualifyKey = (typeof QUALIFY_FIELDS)[number]["key"];
export type QualifyValues = Record<QualifyKey, string>;

export function qualifyValuesFrom(p: {
  nationality: string | null;
  education_level: string | null;
  institution: string | null;
  course: string | null;
  level: string | null;
  cgpa: number | null;
  graduation_year: number | null;
}): QualifyValues {
  return {
    nationality: p.nationality ?? "",
    educationLevel: p.education_level ?? "",
    institution: p.institution ?? "",
    course: p.course ?? "",
    level: p.level ?? "",
    cgpa: p.cgpa?.toString() ?? "",
    graduationYear: p.graduation_year?.toString() ?? "",
  };
}

let zonesCache: string[] | null = null;

/** Timezones for the picker: the browser's full list when available. Cached (stable for useSyncExternalStore). */
export function timezoneList(): string[] {
  if (zonesCache) return zonesCache;
  try {
    const list = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.("timeZone");
    if (list?.length) return (zonesCache = list);
  } catch {}
  return (zonesCache = ["Africa/Lagos", "Africa/Accra", "Africa/Nairobi", "Africa/Johannesburg", "Europe/London", "UTC"]);
}
