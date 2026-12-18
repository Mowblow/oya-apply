import { DateTime } from "luxon";

// Common abbreviations seen in posts → IANA zones.
const ZONE_ALIASES: Record<string, string> = {
  WAT: "Africa/Lagos",
  "WEST AFRICA TIME": "Africa/Lagos",
  NIGERIA: "Africa/Lagos",
  LAGOS: "Africa/Lagos",
  CAT: "Africa/Maputo",
  EAT: "Africa/Nairobi",
  SAST: "Africa/Johannesburg",
  GMT: "UTC",
  UTC: "UTC",
  BST: "Europe/London",
  CET: "Europe/Paris",
  CEST: "Europe/Paris",
  EST: "America/New_York",
  EDT: "America/New_York",
  ET: "America/New_York",
  PST: "America/Los_Angeles",
  PDT: "America/Los_Angeles",
  PT: "America/Los_Angeles",
};

export function resolveZone(zone: string | null | undefined, fallback: string): string {
  if (!zone) return fallback;
  const z = zone.trim();
  if (DateTime.now().setZone(z).isValid) return z;
  const alias = ZONE_ALIASES[z.toUpperCase()];
  if (alias) return alias;
  const offset = z.match(/^(?:GMT|UTC)\s*([+-]\d{1,2})(?::?(\d{2}))?$/i);
  if (offset) {
    const h = Number(offset[1]);
    const m = Number(offset[2] ?? 0);
    const fixed = `UTC${h >= 0 ? "+" : "-"}${Math.abs(h)}${m ? ":" + String(m).padStart(2, "0") : ""}`;
    if (DateTime.now().setZone(fixed).isValid) return fixed;
  }
  return fallback;
}

/**
 * Build the UTC deadline. No time → 23:59. No timezone → the user's timezone.
 * Returns null when the date is missing or invalid.
 */
export function buildDeadlineAt(
  date: string | null | undefined,
  time: string | null | undefined,
  zone: string,
): string | null {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const t = time && /^\d{1,2}:\d{2}$/.test(time) ? time.padStart(5, "0") : "23:59";
  const dt = DateTime.fromISO(`${date}T${t}`, { zone });
  return dt.isValid ? dt.toUTC().toISO() : null;
}

/** Split a UTC deadline back into local date/time for editing. */
export function splitDeadline(deadlineAt: string | null, zone: string) {
  if (!deadlineAt) return { date: null, time: null };
  const dt = DateTime.fromISO(deadlineAt, { zone: "utc" }).setZone(zone);
  return { date: dt.toISODate(), time: dt.toFormat("HH:mm") };
}

export type TimeLeft = {
  closed: boolean;
  /** Big number on the tile. */
  big: string;
  /** Small label under it. */
  small: string;
  /** "2 days", "5 hours" — for sentences. */
  phrase: string;
  /** Within 3 days: the only case shown in orange. */
  urgent: boolean;
  days: number;
};

export function timeLeft(deadlineAt: string | null, now: DateTime = DateTime.now()): TimeLeft | null {
  if (!deadlineAt) return null;
  const end = DateTime.fromISO(deadlineAt, { zone: "utc" });
  const ms = end.toMillis() - now.toMillis();
  if (ms <= 0) return { closed: true, big: "0", small: "closed", phrase: "0 days", urgent: false, days: 0 };
  const hours = ms / 3_600_000;
  if (hours < 24) {
    const h = Math.max(1, Math.floor(hours));
    const label = h === 1 ? "hour" : "hours";
    return { closed: false, big: String(h), small: `${label} left`, phrase: `${h} ${label}`, urgent: true, days: 0 };
  }
  const days = Math.floor(hours / 24);
  const label = days === 1 ? "day" : "days";
  return { closed: false, big: String(days), small: `${label} left`, phrase: `${days} ${label}`, urgent: days <= 3, days };
}

/** "Thu 17 Dec" */
export function shortDate(iso: string, zone: string) {
  return DateTime.fromISO(iso, { zone: "utc" }).setZone(zone).toFormat("ccc d LLL");
}

/** "Thu 17 Dec 2026, 11:59pm" */
export function closingLabel(iso: string, zone: string) {
  return DateTime.fromISO(iso, { zone: "utc" }).setZone(zone).toFormat("ccc d LLL yyyy, h:mma").replace(/AM$|PM$/, (m) => m.toLowerCase());
}

/** "Sat 16 Jan 2027, 10:00am", or just the day for an all-day event. */
export function eventLabel(iso: string, zone: string) {
  const dt = DateTime.fromISO(iso, { zone: "utc" }).setZone(zone);
  if (dt.hour === 0 && dt.minute === 0) return dt.toFormat("ccc d LLL yyyy");
  return dt.toFormat("ccc d LLL yyyy, h:mma").replace(/AM$|PM$/, (m) => m.toLowerCase());
}

/** "Wed 16 Dec, 9am" */
export function reminderLabel(iso: string, zone: string) {
  const dt = DateTime.fromISO(iso, { zone: "utc" }).setZone(zone);
  return dt.toFormat(dt.minute ? "ccc d LLL, h:mma" : "ccc d LLL, ha").replace(/AM$|PM$/, (m) => m.toLowerCase());
}

/** Friendly zone name for labels: "Lagos time". */
export function zoneLabel(zone: string) {
  const city = zone.split("/").pop()?.replace(/_/g, " ");
  return zone.includes("/") ? `${city} time` : zone;
}

/** Event start in UTC. No time → midnight (shown as an all-day event). */
export function buildEventAt(date: string | null | undefined, time: string | null | undefined, zone: string): string | null {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const t = time && /^\d{1,2}:\d{2}$/.test(time) ? time.padStart(5, "0") : "00:00";
  const dt = DateTime.fromISO(`${date}T${t}`, { zone });
  return dt.isValid ? dt.toUTC().toISO() : null;
}

/** Split an event start back into local date/time (time null when it's an all-day event). */
export function splitEvent(eventAt: string | null, zone: string) {
  if (!eventAt) return { date: null, time: null };
  const dt = DateTime.fromISO(eventAt, { zone: "utc" }).setZone(zone);
  return { date: dt.toISODate(), time: dt.hour === 0 && dt.minute === 0 ? null : dt.toFormat("HH:mm") };
}
