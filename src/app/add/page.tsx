import type { Metadata } from "next";
import { BackLink } from "@/components/ui/BackLink";
import { AppShell } from "@/components/AppShell";
import { h1 } from "@/components/ui/styles";
import { AppPreview } from "@/components/AppPreview";
import { AddForm } from "./AddForm";

export const metadata: Metadata = { title: "Add an opportunity" };

// 4 · Add an opportunity
export default function AddPage() {
  return (
    <AppShell current="add">
      {/* Phones: one column, "Read it for me" stuck to the bottom. 1024px+: the form (capped at a
          comfortable 48rem) and, beside it, what you'll get back and the WhatsApp shortcut. */}
      <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,48rem)_clamp(18rem,26vw,24rem)] lg:justify-between lg:items-start lg:gap-x-[clamp(2rem,4vw,5rem)]">
        <div className="flex min-w-0 flex-1 flex-col lg:min-h-full">
          <BackLink href="/tracker">Tracker</BackLink>
          <h1 className={`mt-3 ${h1}`}>Add an opportunity</h1>
          <p className="mt-2 leading-normal text-muted">
            Drop in whatever you have. We’ll find the deadline and the details.
          </p>
          <AddForm />
        </div>
        <aside className="hidden flex-col gap-4 lg:flex lg:pt-[clamp(4.5rem,9vh,6.5rem)]">
          <AppPreview />
        </aside>
      </div>
    </AppShell>
  );
}
