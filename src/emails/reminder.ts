import { tokens as t } from "@/lib/tokens";

export type ReminderEmailItem = {
  title: string;
  closesLabel: string; // "Thu 17 Dec 2026, 11:59pm (Lagos time)"
  timeLeft: string; // "2 days"
  benefit: string | null; // one line
  needsHeading: string; // "What you need" | "Still to do"
  needs: string[];
  applyUrl: string | null;
  appliedUrl: string; // GET /api/applied?token=…
};

export type ReminderEmailData = {
  firstName: string;
  items: ReminderEmailItem[]; // soonest deadline first
  unsubscribeUrl: string;
  settingsUrl: string;
  /** Absolute origin for images, e.g. https://oyaapply.com. Empty = relative (preview only). */
  appUrl: string;
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const font = "'Atkinson Hyperlegible', Arial, Helvetica, sans-serif";
const display = "Nunito, 'Arial Rounded MT Bold', Arial, Helvetica, sans-serif";

export function reminderSubject(d: Pick<ReminderEmailData, "firstName" | "items">) {
  const [first, ...rest] = d.items;
  const more = rest.length ? ` (+${rest.length} more)` : "";
  return `${d.firstName}, ${first.title} closes in ${first.timeLeft}${more}`;
}

function itemHtml(it: ReminderEmailItem, index: number) {
  const needs = it.needs.length
    ? `<p style="margin:20px 0 0;font-family:${display};font-weight:800;font-size:19px;color:${t.ink};">${esc(it.needsHeading)}</p>
       <ul style="margin:8px 0 0;padding-left:20px;font-size:16px;line-height:1.5;">${it.needs.map((n) => `<li style="margin:4px 0;">${esc(n)}</li>`).join("")}</ul>`
    : "";
  const button = it.applyUrl
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;">
       <tr><td align="center" style="border-radius:12px;background:${t.accent};">
         <a href="${esc(it.applyUrl)}" style="display:block;padding:17px 16px;font-family:${font};font-size:17px;font-weight:700;color:#ffffff;text-decoration:none;">Open the application</a>
       </td></tr></table>`
    : "";
  const heading =
    index === 0
      ? `<h1 style="margin:24px 0 0;font-family:${display};font-weight:800;font-size:30px;line-height:1.15;letter-spacing:-0.4px;color:${t.ink};">${esc(it.title)} closes in <span style="white-space:nowrap;border-bottom:5px solid ${t.swoosh};">${esc(it.timeLeft)}.</span></h1>`
      : `<h2 style="margin:0;font-family:${display};font-weight:800;font-size:24px;line-height:1.2;color:${t.ink};">${esc(it.title)} closes in ${esc(it.timeLeft)}.</h2>`;
  return `${heading}
    <p style="margin:16px 0 0;font-size:17px;line-height:1.55;">Applications close <b>${esc(it.closesLabel)}</b>.${it.benefit ? ` ${esc(it.benefit)}` : ""}</p>
    ${needs}
    ${button}
    <p style="margin:16px 0 0;text-align:center;"><a href="${esc(it.appliedUrl)}" style="display:inline-block;padding:12px 0;font-family:${font};font-size:16px;font-weight:700;color:${t.done};">I’ve already applied, stop reminding me</a></p>`;
}

// Reminder email: one per user per day, covering every opportunity due that day.
// Table layout and inline styles so Gmail and other clients render it.
export function renderReminderEmail(d: ReminderEmailData) {
  const subject = reminderSubject(d);
  const intro =
    d.items.length > 1
      ? `Hi ${d.firstName}, ${d.items.length} of your saved opportunities are coming up. Soonest first:`
      : `Hi ${d.firstName}, a quick nudge so this one doesn’t slip away.`;

  const blocks = d.items
    .map(
      (it, i) => `<tr><td style="padding:${i === 0 ? "0 32px 32px" : "32px"};font-family:${font};color:${t.ink};${i > 0 ? `border-top:1px solid ${t.line};` : ""}">${itemHtml(it, i)}</td></tr>`,
    )
    .join("");

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${esc(subject)}</title>
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Nunito:wght@800&display=swap" rel="stylesheet">
</head>
<body style="margin:0;padding:0;background:${t.surface};">
<div style="display:none;max-height:0;overflow:hidden;">${esc(d.items[0].title)} closes ${esc(d.items[0].closesLabel)}.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${t.surface};">
<tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;background:${t.bg};border-radius:20px;">
  <tr><td style="padding:32px 32px 0;font-family:${font};color:${t.ink};">
    <img src="${esc(d.appUrl)}/brand/logo.png" alt="Oya Apply" width="120" height="36" style="display:block;width:120px;height:auto;border:0;">
    <p style="margin:24px 0 0;font-size:17px;line-height:1.55;">${esc(intro)}</p>
  </td></tr>
  ${blocks}
  </table>
  <p style="margin:20px auto 0;max-width:520px;font-family:${font};font-size:14px;line-height:1.5;color:${t.muted};text-align:center;">We read the deadline from the post you shared, so check the official page to be sure. <a href="${esc(d.settingsUrl)}" style="color:${t.muted};">Reminder settings</a> or <a href="${esc(d.unsubscribeUrl)}" style="color:${t.muted};">unsubscribe</a>.</p>
</td></tr>
</table>
</body>
</html>`;

  const text = [
    `Hi ${d.firstName},`,
    "",
    ...d.items.flatMap((it) => [
      `${it.title} closes in ${it.timeLeft}: ${it.closesLabel}.`,
      ...(it.benefit ? [it.benefit] : []),
      ...(it.needs.length ? [`${it.needsHeading}:`, ...it.needs.map((n) => `- ${n}`)] : []),
      ...(it.applyUrl ? [`Open the application: ${it.applyUrl}`] : []),
      `I've already applied, stop reminding me: ${it.appliedUrl}`,
      "",
    ]),
    "We read the deadline from the post you shared, so check the official page to be sure.",
    `Reminder settings: ${d.settingsUrl}`,
    `Unsubscribe: ${d.unsubscribeUrl}`,
  ].join("\n");

  return { subject, html, text };
}

export const sampleReminderEmail: ReminderEmailData = {
  firstName: "Ola",
  items: [
    {
      title: "Bright Futures Undergraduate Scholarship",
      closesLabel: "Thu 17 Dec 2026, 11:59pm (Lagos time)",
      timeLeft: "1 day",
      benefit: "₦500,000 a year towards tuition, plus mentorship.",
      needsHeading: "What you need",
      needs: ["Transcript", "Admission letter", "Essay: Why you deserve this scholarship (500 words, PDF)"],
      applyUrl: "https://brightfutures.example/apply",
      appliedUrl: "#",
    },
  ],
  unsubscribeUrl: "#",
  settingsUrl: "/profile",
  appUrl: "",
};
