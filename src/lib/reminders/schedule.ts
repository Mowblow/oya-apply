import { DateTime } from "luxon";

export type ReminderKind = "next_day" | "halfway" | "7d" | "2d" | "day_of";
export type PlannedReminder = { kind: ReminderKind; sendAt: string };

export type SchedulePlan = {
  reminders: PlannedReminder[];
  /** The deadline is today (user's timezone): nothing scheduled, warn on save. */
  closingToday: boolean;
  /** The deadline has already passed. */
  closed: boolean;
};

const SEND_HOUR = 9;
const MAX_PER_OPPORTUNITY = 5;

/**
 * Reminders at 09:00 in the user's timezone, by how many calendar days away the deadline is:
 *  - 0 (today):  none, closingToday warning
 *  - 1–2:        next morning (if before the deadline), morning of
 *  - 3–14:       next day, 2 days before, morning of
 *  - 15–45:      next day, 7 days before, 2 days before, morning of
 *  - over 45:    next day, halfway, 7 days before, 2 days before, morning of
 * Times already past, or at/after the deadline, are skipped. Duplicated times keep the later kind.
 */
export function planReminders(deadlineAt: string | null, zone: string, now: DateTime = DateTime.now()): SchedulePlan {
  if (!deadlineAt) return { reminders: [], closingToday: false, closed: false };

  const deadline = DateTime.fromISO(deadlineAt, { zone: "utc" }).setZone(zone);
  const localNow = now.setZone(zone);
  if (deadline <= localNow) return { reminders: [], closingToday: false, closed: true };

  const today = localNow.startOf("day");
  const deadlineDay = deadline.startOf("day");
  const daysAway = Math.round(deadlineDay.diff(today, "days").days);
  if (daysAway <= 0) return { reminders: [], closingToday: true, closed: false };

  const at9 = (day: DateTime) => day.set({ hour: SEND_HOUR, minute: 0, second: 0, millisecond: 0 });
  const nextDay = at9(today.plus({ days: 1 }));
  const dayOf = at9(deadlineDay);

  const wanted: [ReminderKind, DateTime][] = [];
  if (daysAway < 3) {
    wanted.push(["next_day", nextDay], ["day_of", dayOf]);
  } else if (daysAway <= 14) {
    wanted.push(["next_day", nextDay], ["2d", at9(deadlineDay.minus({ days: 2 }))], ["day_of", dayOf]);
  } else if (daysAway <= 45) {
    wanted.push(
      ["next_day", nextDay],
      ["7d", at9(deadlineDay.minus({ days: 7 }))],
      ["2d", at9(deadlineDay.minus({ days: 2 }))],
      ["day_of", dayOf],
    );
  } else {
    const halfway = at9(today.plus({ days: Math.round(daysAway / 2) }));
    wanted.push(
      ["next_day", nextDay],
      ["halfway", halfway],
      ["7d", at9(deadlineDay.minus({ days: 7 }))],
      ["2d", at9(deadlineDay.minus({ days: 2 }))],
      ["day_of", dayOf],
    );
  }

  const byTime = new Map<number, PlannedReminder>();
  for (const [kind, when] of wanted) {
    if (when <= localNow || when >= deadline) continue; // past, or not before the deadline
    byTime.set(when.toMillis(), { kind, sendAt: when.toUTC().toISO()! }); // same time: later kind wins
  }
  const reminders = [...byTime.values()]
    .sort((a, b) => a.sendAt.localeCompare(b.sendAt))
    .slice(-MAX_PER_OPPORTUNITY);

  return { reminders, closingToday: false, closed: false };
}
