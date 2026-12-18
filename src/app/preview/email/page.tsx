import type { Metadata } from "next";
import { BackLink } from "@/components/ui/BackLink";
import { renderReminderEmail, sampleReminderEmail } from "@/emails/reminder";

export const metadata: Metadata = { title: "Reminder email preview", robots: { index: false } };

// C · Reminder email, previewed with sample data.
export default function EmailPreviewPage() {
  const { subject, html } = renderReminderEmail(sampleReminderEmail);
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[600px] flex-col bg-surface text-ink">
      <div className="bg-card px-4 pt-3 pb-5 sm:px-7">
        <BackLink href="/tracker">Tracker</BackLink>
        <div className="mt-2 text-[19px] font-bold">{subject}</div>
        <div className="mt-1 text-sm text-muted">From Oya Apply (reminders@oyaapply.com), Wed 16 Dec, 9:00am</div>
      </div>
      <iframe title="Email body" srcDoc={html} className="h-[780px] w-full flex-1 border-0" />
    </main>
  );
}
