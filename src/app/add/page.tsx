import type { Metadata } from "next";
import { BackLink } from "@/components/ui/BackLink";
import { Screen } from "@/components/ui/Screen";
import { h1 } from "@/components/ui/styles";
import { AddForm } from "./AddForm";

export const metadata: Metadata = { title: "Add an opportunity" };

// 4 · Add an opportunity
export default function AddPage() {
  return (
    <Screen className="px-4 pt-3 pb-6">
      <BackLink href="/tracker">Tracker</BackLink>
      <h1 className={`mt-3 ${h1}`}>Add an opportunity</h1>
      <p className="mt-2 leading-normal text-muted">
        Drop in whatever you have. We’ll find the deadline and the details.
      </p>
      <AddForm />
    </Screen>
  );
}
