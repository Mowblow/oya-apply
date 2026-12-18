import type { Metadata } from "next";
import { BackLink } from "@/components/ui/BackLink";
import { renderReminderEmail, sampleReminderEmail } from "@/emails/reminder";

export const metadata: Metadata = { title: "Reminder email preview", robots: { index: false } };

// C · Reminder email, previewed with sample data.
export default function EmailPreviewPage() {
  const { subject, html } = renderReminderEmail(sampleReminderEmail);
  return (
    <main className="flex min-h-dvh w-full flex-col bg-surface text-ink">
      <div className="bg-card px-page pt-3 pb-5">
        <BackLink href="/tracker">Tracker</BackLink>
        <div className="mt-2 text-h2 font-bold">{subject}</div>
        <div className="mt-1 text-base text-muted">From Oya Apply (reminders@oyaapply.com), Wed 16 Dec, 9:00am</div>
      </div>
      <iframe title="Email body" srcDoc={html} className="min-h-[85dvh] w-full flex-1 border-0" />
    </main>
  );
}
