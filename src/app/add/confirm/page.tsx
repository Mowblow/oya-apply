import type { Metadata } from "next";
import Link from "next/link";
import { BackLink } from "@/components/ui/BackLink";
import { card, field, guessed, h1, h2, primaryButton, quietButton } from "@/components/ui/styles";
import { getOpportunity, type Requirement } from "@/lib/sample-data";

export const metadata: Metadata = { title: "Is this right?" };

const reqIcon: Record<Requirement["status"], { mark: string; cls: string }> = {
  match: { mark: "✓", cls: "bg-done-bg text-done" },
  unsure: { mark: "?", cls: "bg-check text-ink" },
  no: { mark: "✕", cls: "bg-urgent text-ink" },
};

// 5 · Check & save
export default function ConfirmPage() {
  const opp = getOpportunity("bright-futures")!;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-surface text-ink">
      <div className="flex flex-col bg-bg px-4 pt-3 pb-5">
        <BackLink href="/add">Edit the post</BackLink>
        <h1 className={`mt-3 ${h1}`}>Is this right?</h1>
        <p className="mt-2 leading-normal text-muted">
          Fix anything we got wrong. Parts we guessed are <mark className={guessed}>marked like this</mark>.
        </p>
      </div>

      <div className="flex flex-col gap-3 p-4">
        <section className={`${card} flex flex-col gap-2`}>
          <label htmlFor="title" className="font-bold">
            Name
          </label>
          <input id="title" defaultValue={opp.name} className={field} />
          <label htmlFor="type" className="mt-2 font-bold">
            Type
          </label>
          <select id="type" defaultValue={opp.type} className={field}>
            <option>Scholarship</option>
            <option>Internship</option>
            <option>Job</option>
            <option>Grant</option>
            <option>Other</option>
          </select>
        </section>

        <section className={`${card} flex flex-col gap-3`}>
          <div className="flex items-baseline justify-between">
            <h2 className={h2}>Deadline</h2>
            <span className="font-bold">{opp.daysLeft} days left</span>
          </div>
          <p className="font-display text-[26px] leading-[1.15] font-extrabold">
            Thu 17 Dec 2026,
            <br />
            <mark className={guessed}>11:59pm Lagos time</mark>
          </p>
          <p className="text-[15px] leading-normal text-muted">
            The post gives a date but no time, so we used the end of the day. We read it from “Deadline: 17th
            December 2026” and ignored “Portal opens 1st December”.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className="h-12 rounded-xl border-[1.5px] border-line bg-card font-bold text-ink hover:bg-surface"
            >
              Change it
            </button>
            <button type="button" className="h-12 rounded-xl border-[1.5px] border-ink bg-ink font-bold text-white">
              That’s right
            </button>
          </div>
        </section>

        <section className={card}>
          <h2 className={h2}>Your reminders</h2>
          <p className="mt-2 leading-normal">
            By email on <b className="font-bold">Wed 16 Dec</b> and <b className="font-bold">Thu 17 Dec</b>, both at
            9am. The 7-day and 3-day reminders have already passed.
          </p>
        </section>

        <section className={card}>
          <h2 className={h2}>What you get</h2>
          <p className="mt-2 leading-normal">{opp.benefit}</p>
        </section>

        <section className={card}>
          <h2 className={h2}>Can you apply?</h2>
          <ul className="mt-3 flex flex-col gap-3">
            {opp.requirements.map((r) => (
              <li key={r.text} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full text-[15px] font-bold ${reqIcon[r.status].cls}`}
                >
                  {reqIcon[r.status].mark}
                </span>
                <div>
                  <div className="leading-[1.35]">{r.text}</div>
                  <div className="mt-0.5 text-sm text-muted">{r.note}</div>
                </div>
              </li>
            ))}
          </ul>
          <Link href="/" className="mt-1 inline-flex min-h-11 items-center font-bold text-ink hover:text-accent-press">
            Add your CGPA to your profile
          </Link>
        </section>

        <section className={`${card} flex flex-col gap-2`}>
          <label htmlFor="applylink" className="font-bold">
            Application link
          </label>
          <input id="applylink" type="url" inputMode="url" defaultValue="brightfutures.example/apply" className={field} />
        </section>
      </div>

      <div className="sticky bottom-0 mt-auto flex flex-col gap-1 bg-bg px-4 pt-4 pb-6">
        <Link href="/tracker" className={primaryButton}>
          Save and remind me
        </Link>
        <Link href="/tracker" className={quietButton}>
          Don’t save
        </Link>
      </div>
    </main>
  );
}
