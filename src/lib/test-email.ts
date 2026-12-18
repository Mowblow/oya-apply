import "server-only";

import { tokens as t } from "@/lib/tokens";
import { sendMail } from "@/lib/mailer";

/** The onboarding test email users find and mark as important. */
export async function sendTestEmail(to: string, firstName: string) {
  const html = `<!doctype html><html><body style="margin:0;background:${t.surface};font-family:'Atkinson Hyperlegible',Arial,sans-serif;color:${t.ink};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:${t.bg};border-radius:20px;"><tr><td style="padding:32px;">
<h1 style="margin:0;font-family:Nunito,Arial,sans-serif;font-weight:800;font-size:28px;line-height:1.15;">${firstName}, this is your test reminder.</h1>
<p style="margin:16px 0 0;font-size:17px;line-height:1.55;">Deadline reminders from Oya Apply will look like this. If this landed in Spam, tap “Not spam”. Then mark it as important so your phone pings you for reminders and nothing else.</p>
</td></tr></table></td></tr></table></body></html>`;
  await sendMail({
    to,
    subject: `${firstName}, this is your Oya Apply test reminder`,
    html,
    text: `${firstName}, this is your test reminder.\n\nDeadline reminders from Oya Apply will look like this. If this landed in Spam, mark it "Not spam", then mark it as important.`,
  });
}
