import type { Metadata } from "next";
import Link from "next/link";
import { AppPreview } from "@/components/AppPreview";
import { SplitScreen } from "@/components/SplitScreen";
import { h1, primaryButton, quietButton } from "@/components/ui/styles";
import { SendAgainButton } from "./SendAgainButton";

export const metadata: Metadata = { title: "Let our reminders through" };

const steps = [
  {
    title: "Find the test email",
    body: "If it’s in Spam, open it and tap “Not spam”.",
  },
  {
    title: "Mark it as important",
    body: "In Gmail, open the menu on the email and choose “Mark as important”.",
  },
  {
    title: "Only get pinged for important email",
    body: "Gmail settings, then your account, then Notifications: choose “High priority only”.",
  },
];

// 2 · Don't miss our emails
export default function SetupEmailPage() {
  return (
    <SplitScreen
      aside={
        <>
          <p className="text-muted">Step 2 of 2</p>
          <h1 className={`mt-2 ${h1}`}>Let our reminders through</h1>
          <p className="mt-3 text-lg leading-normal text-pretty text-muted">
            Keep your other email quiet. One minute of setup and only Oya Apply
            reminders will ping your phone.
          </p>
          <p className="mt-6 rounded-xl bg-surface p-4 leading-[1.4]">
            Our reminders come from{" "}
            <b className="font-bold break-all">
              {process.env.GMAIL_USER || "Oya Apply"}
            </b>
            . We just sent you a test.
          </p>
          <AppPreview className="mt-10 hidden lg:block" />
        </>
      }
    >
      <ol className="mt-6 flex flex-col gap-5 lg:mt-0">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-4">
            <span className="min-w-4 font-display text-title leading-[1.1] font-extrabold">
              {i + 1}
            </span>
            <div>
              <div className="font-bold">{s.title}</div>
              <div className="mt-1 leading-[1.45] text-muted">{s.body}</div>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-auto flex flex-col gap-2 pt-8 lg:mt-0 lg:pt-10">
        <Link href="/tracker" className={primaryButton}>
          I’ve found the test email
        </Link>
        <div className="grid grid-cols-2 gap-2">
          <SendAgainButton />
          <Link href="/tracker" className={quietButton}>
            Do this later
          </Link>
        </div>
      </div>
    </SplitScreen>
  );
}
