import { tokens as t } from "@/lib/tokens";

export type ReminderEmailData = {
  firstName: string;
  opportunityName: string;
  shortName: string; // used in the subject line
  whenLabel: string; // "tomorrow", "in 3 days", "today"
  closesLabel: string; // "Thursday at 11:59pm"
  savedLabel: string; // "on Monday"
  benefit: string; // "It’s ₦500,000 a year towards your tuition, plus a mentor."
  applyUrl: string;
  appliedUrl: string; // one-tap "I've already applied"
  settingsUrl: string;
  unsubscribeUrl: string;
  /** Absolute origin for images, e.g. https://oyaapply.com. Empty = relative (preview only). */
  appUrl: string;
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const font = "'Atkinson Hyperlegible', Arial, Helvetica, sans-serif";
const display = "Nunito, 'Arial Rounded MT Bold', Arial, Helvetica, sans-serif";

// C · Reminder email. Table layout and inline styles so Gmail and other clients render it.
export function renderReminderEmail(d: ReminderEmailData) {
  const subject = `${d.firstName}, the ${d.shortName} closes ${d.whenLabel}`;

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
<div style="display:none;max-height:0;overflow:hidden;">Applications close ${esc(d.closesLabel)}.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${t.surface};">
<tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;background:${t.bg};border-radius:20px;">
  <tr><td style="padding:32px;font-family:${font};color:${t.ink};">
    <img src="${esc(d.appUrl)}/brand/logo.png" alt="Oya Apply" width="120" height="36" style="display:block;width:120px;height:auto;border:0;">
    <h1 style="margin:24px 0 0;font-family:${display};font-weight:800;font-size:32px;line-height:1.15;letter-spacing:-0.4px;color:${t.ink};">${esc(d.firstName)}, this one closes <span style="white-space:nowrap;border-bottom:5px solid ${t.swoosh};">${esc(d.whenLabel)}.</span></h1>
    <p style="margin:24px 0 0;font-size:17px;line-height:1.55;">Remember the <b>${esc(d.opportunityName)}</b> you saved ${esc(d.savedLabel)}? Applications close <b>${esc(d.closesLabel)}</b>.</p>
    <p style="margin:16px 0 0;font-size:17px;line-height:1.55;">${esc(d.benefit)} If you set aside some time tonight, you can still make it.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;">
    <tr><td align="center" style="border-radius:12px;background:${t.accent};">
      <a href="${esc(d.applyUrl)}" style="display:block;padding:17px 16px;font-family:${font};font-size:17px;font-weight:700;color:#ffffff;text-decoration:none;">Open the application</a>
    </td></tr>
    </table>
    <p style="margin:16px 0 0;text-align:center;"><a href="${esc(d.appliedUrl)}" style="display:inline-block;padding:12px 0;font-family:${font};font-size:16px;font-weight:700;color:${t.done};">I’ve already applied, stop reminding me</a></p>
  </td></tr>
  </table>
  <p style="margin:20px auto 0;max-width:520px;font-family:${font};font-size:14px;line-height:1.5;color:${t.muted};text-align:center;">We read the deadline from the post you shared, so check the official page to be sure. <a href="${esc(d.settingsUrl)}" style="color:${t.muted};">Reminder settings</a> or <a href="${esc(d.unsubscribeUrl)}" style="color:${t.muted};">unsubscribe</a>.</p>
</td></tr>
</table>
</body>
</html>`;

  const text = [
    `${d.firstName}, this one closes ${d.whenLabel}.`,
    "",
    `Remember the ${d.opportunityName} you saved ${d.savedLabel}? Applications close ${d.closesLabel}.`,
    `${d.benefit} If you set aside some time tonight, you can still make it.`,
    "",
    `Open the application: ${d.applyUrl}`,
    `I've already applied, stop reminding me: ${d.appliedUrl}`,
    "",
    "We read the deadline from the post you shared, so check the official page to be sure.",
    `Reminder settings: ${d.settingsUrl}`,
    `Unsubscribe: ${d.unsubscribeUrl}`,
  ].join("\n");

  return { subject, html, text };
}

export const sampleReminderEmail: ReminderEmailData = {
  firstName: "Ola",
  opportunityName: "Bright Futures Undergraduate Scholarship",
  shortName: "Bright Futures Scholarship",
  whenLabel: "tomorrow",
  closesLabel: "Thursday at 11:59pm",
  savedLabel: "on Monday",
  benefit: "It’s ₦500,000 a year towards your tuition, plus a mentor.",
  applyUrl: "https://brightfutures.example/apply",
  appliedUrl: "/opportunities/bright-futures",
  settingsUrl: "/",
  unsubscribeUrl: "/",
  appUrl: "",
};
