import Link from "next/link";
import { h1, primaryButton } from "@/components/ui/styles";
import { STEP_LABEL, type ReadStep } from "@/lib/read-client";

// Shown while the post is read. Steps tick off as the server reports them.
export function ReadingPost({ step = null, withPage = false }: { step?: ReadStep | null; withPage?: boolean }) {
  const steps: ReadStep[] = withPage ? ["opening", "reading", "checking"] : ["reading", "checking"];
  const current = step ? steps.indexOf(step) : 0;
  return (
    <div className="flex flex-1 flex-col justify-center gap-3 px-4">
      <div role="status" aria-live="polite" className="font-display text-[30px] leading-[1.1] font-extrabold tracking-[-0.4px]">
        {STEP_LABEL[steps[Math.max(current, 0)]]}
      </div>
      <ul className="mt-2 flex flex-col gap-2 text-[17px]">
        {steps.map((s, i) => (
          <li key={s} className={`flex items-center gap-2 ${i <= current ? "text-ink" : "text-muted"}`}>
            {i < current ? (
              <span aria-hidden="true" className="flex size-3.5 items-center justify-center rounded-full bg-done" />
            ) : i === current ? (
              <span aria-hidden="true" className="size-3.5 animate-spin rounded-full border-2 border-line border-t-accent" />
            ) : (
              <span aria-hidden="true" className="size-3.5 rounded-full border-2 border-line" />
            )}
            {STEP_LABEL[s]}
            {i < current && <span className="sr-only">(done)</span>}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-muted">This usually takes a few seconds.</p>
    </div>
  );
}

// Shown when Gemini is busy and the post was saved to finish later.
export function ReadQueued({ message }: { message: string }) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-3 px-4">
      <h1 className={h1}>{message}</h1>
      <p className="leading-normal text-muted">
        It’s in your tracker now. We’ll fill in the deadline and details within the hour, then you can check them.
      </p>
      <Link href="/tracker" className={`mt-6 ${primaryButton}`}>
        Go to my tracker
      </Link>
    </div>
  );
}
