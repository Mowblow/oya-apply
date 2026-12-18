"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { AppShell } from "@/components/AppShell";
import { OpportunityForm } from "@/components/opportunity/OpportunityForm";
import { BackLink } from "@/components/ui/BackLink";
import { guessed, h1, primaryButton } from "@/components/ui/styles";
import { DRAFT_KEY } from "@/lib/client-api";
import type { OpportunityDraft } from "@/lib/types";

const subscribe = () => () => {};
const read = () => sessionStorage.getItem(DRAFT_KEY);

export function ConfirmClient() {
  const raw = useSyncExternalStore(subscribe, read, () => undefined);
  if (raw === undefined)
    return (
      <AppShell current="add" padded={false} className="bg-surface">
        <div aria-busy="true" />
      </AppShell>
    );

  let draft: OpportunityDraft | null = null;
  try {
    draft = raw ? (JSON.parse(raw) as OpportunityDraft) : null;
  } catch {
    draft = null;
  }

  if (!draft) {
    return (
      <AppShell current="add" className="md:justify-center">
        <h1 className={h1}>Nothing to check yet</h1>
        <p className="mt-3 text-muted">Add a post first and we’ll read it for you.</p>
        <Link href="/add" className={`mt-auto md:mt-8 md:max-w-sm ${primaryButton}`}>
          Add an opportunity
        </Link>
      </AppShell>
    );
  }

  return (
    <AppShell current="add" padded={false} className="bg-surface">
      <OpportunityForm
        initial={draft}
        mode="create"
        header={
          <>
            <BackLink href="/add">Edit the post</BackLink>
            <h1 className={`mt-3 ${h1}`}>Is this right?</h1>
            <p className="mt-2 leading-normal text-muted">
              Fix anything we got wrong. Parts we guessed are <mark className={guessed}>marked like this</mark>.
            </p>
          </>
        }
      />
    </AppShell>
  );
}
