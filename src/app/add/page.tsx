import type { Metadata } from "next";
import { BackLink } from "@/components/ui/BackLink";
import { AppShell } from "@/components/AppShell";
import { h1 } from "@/components/ui/styles";
import { AddForm } from "./AddForm";

export const metadata: Metadata = { title: "Add an opportunity" };

// 4 · Add an opportunity
export default function AddPage() {
  return (
    <AppShell current="add">
      {/* A form reads best at a comfortable width, so it stops growing at 48rem on big screens. */}
      <div className="flex w-full max-w-3xl flex-1 flex-col">
        <BackLink href="/tracker">Tracker</BackLink>
        <h1 className={`mt-3 ${h1}`}>Add an opportunity</h1>
        <p className="mt-2 leading-normal text-muted">
          Drop in whatever you have. We’ll find the deadline and the details.
        </p>
        <AddForm />
      </div>
    </AppShell>
  );
}
