import { DateTime } from "luxon";
import { errorJson, requireUser } from "@/lib/api";
import { appUrl } from "@/lib/app-url";
import type { OpportunityRow } from "@/lib/types";

// Text values in .ics need \ , ; and newlines escaped; lines are folded at 75 octets.
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
function fold(line: string) {
  const out: string[] = [];
  let cur = "";
  for (const ch of line) {
    if (Buffer.byteLength(cur + ch) > 74) {
      out.push(cur);
      cur = " " + ch;
    } else cur += ch;
  }
  out.push(cur);
  return out.join("\r\n");
}
const utc = (dt: DateTime) => dt.toUTC().toFormat("yyyyMMdd'T'HHmmss'Z'");

// GET /api/opportunities/:id/calendar — an .ics file for an event (or any deadline).
// Midnight local start = all-day event; otherwise a 2-hour block (posts rarely give an end time).
export async function GET(_req: Request, ctx: RouteContext<"/api/opportunities/[id]/calendar">) {
  const { id } = await ctx.params;
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const { db, timezone } = auth;
  const { data: o } = await db.from("opportunities").select("*").eq("id", id).maybeSingle<OpportunityRow>();
  if (!o) return errorJson("Not found.", 404);
  const when = o.event_starts_at ?? o.deadline_at;
  if (!when) return errorJson("There’s no date to add yet.", 404);

  const start = DateTime.fromISO(when, { zone: "utc" }).setZone(timezone);
  const allDay = start.hour === 0 && start.minute === 0;
  const isEvent = !!o.event_starts_at;
  const link = `${appUrl()}/opportunities/${o.id}`;
  const notes = [
    o.organisation ?? "",
    isEvent && o.deadline_at && o.deadline_at !== o.event_starts_at
      ? `Register by ${DateTime.fromISO(o.deadline_at).setZone(timezone).toFormat("ccc d LLL yyyy, h:mma")}`
      : "",
    o.application_url ?? "",
    `In Oya Apply: ${link}`,
  ].filter(Boolean);

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Oya Apply//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${o.id}@oya-apply`,
    `DTSTAMP:${utc(DateTime.now())}`,
    ...(allDay
      ? [`DTSTART;VALUE=DATE:${start.toFormat("yyyyMMdd")}`, `DTEND;VALUE=DATE:${start.plus({ days: 1 }).toFormat("yyyyMMdd")}`]
      : [`DTSTART:${utc(start)}`, `DTEND:${utc(isEvent ? start.plus({ hours: 2 }) : start)}`]),
    `SUMMARY:${esc(isEvent ? o.title : `Deadline: ${o.title}`)}`,
    `DESCRIPTION:${esc(notes.join("\n"))}`,
    ...(o.application_url ? [`URL:${esc(o.application_url)}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  const name = (o.title.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").slice(0, 60) || "event").toLowerCase();
  return new Response(lines.map(fold).join("\r\n") + "\r\n", {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": `attachment; filename="${name}.ics"`,
      "cache-control": "private, no-store",
    },
  });
}
