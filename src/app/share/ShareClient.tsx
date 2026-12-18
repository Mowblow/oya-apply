"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ReadingPost } from "@/components/ReadingPost";
import { h1, primaryButton, quietButton } from "@/components/ui/styles";
import { api, DRAFT_KEY } from "@/lib/client-api";
import type { OpportunityDraft } from "@/lib/types";

export function ShareClient() {
  const params = useSearchParams();
  const router = useRouter();
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const text = [params.get("title"), params.get("text"), params.get("url")].filter(Boolean).join("\n\n").trim();
    if (!text) {
      router.replace("/add");
      return;
    }
    const onlyLink = /^https?:\/\/\S+$/.test(text);
    api<{ draft: OpportunityDraft }>("/api/extract", { body: onlyLink ? { type: "link", url: text } : { type: "text", text } }).then(
      (res) => {
        if (res.error || !res.data) return setError(res.error ?? "Something went wrong.");
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify(res.data.draft));
        router.replace("/add/confirm");
      },
    );
  }, [params, router]);

  if (!error) return <ReadingPost />;
  return (
    <div className="flex flex-1 flex-col justify-center gap-3 px-4">
      <h1 className={h1}>We couldn’t read that</h1>
      <p className="leading-normal text-muted">{error}</p>
      <Link href="/add" className={`mt-6 ${primaryButton}`}>
        Paste it instead
      </Link>
      <Link href="/tracker" className={quietButton}>
        Cancel
      </Link>
    </div>
  );
}
