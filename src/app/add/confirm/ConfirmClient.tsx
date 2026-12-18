"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { OpportunityForm } from "@/components/opportunity/OpportunityForm";
import { BackLink } from "@/components/ui/BackLink";
import { guessed, h1, primaryButton } from "@/components/ui/styles";
import { DRAFT_KEY } from "@/lib/client-api";
import type { OpportunityDraft } from "@/lib/types";

const subscribe = () => () => {};
const read = () => sessionStorage.getItem(DRAFT_KEY);

export function ConfirmClient() {
  const raw = useSyncExternalStore(subscribe, read, () => undefined);
  if (raw === undefined) return <main className="mx-auto min-h-dvh w-full max-w-[480px] bg-surface" aria-busy="true" />;

  let draft: OpportunityDraft | null = null;
  try {
    draft = raw ? (JSON.parse(raw) as OpportunityDraft) : null;
  } catch {
    draft = null;
  }

  if (!draft) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-bg px-6 pt-12 pb-8 text-ink">
        <h1 className={h1}>Nothing to check yet</h1>
        <p className="mt-3 text-muted">Add a post first and we’ll read it for you.</p>
        <Link href="/add" className={`mt-auto ${primaryButton}`}>
          Add an opportunity
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-surface text-ink">
      <div className="flex flex-col bg-bg px-4 pt-3 pb-5">
        <BackLink href="/add">Edit the post</BackLink>
        <h1 className={`mt-3 ${h1}`}>Is this right?</h1>
        <p className="mt-2 leading-normal text-muted">
          Fix anything we got wrong. Parts we guessed are <mark className={guessed}>marked like this</mark>.
        </p>
      </div>
      <OpportunityForm initial={draft} mode="create" />
    </main>
  );
}
