"use client";

import Link from "next/link";
import { useState } from "react";
import { ImageIcon } from "@/components/ui/icons";
import { field, primaryButton } from "@/components/ui/styles";
import { sampleSharedPost } from "@/lib/sample-data";

type Tab = "text" | "link" | "shot";
const tabs: { id: Tab; label: string }[] = [
  { id: "text", label: "Text" },
  { id: "link", label: "Link" },
  { id: "shot", label: "Screenshot" },
];

export function AddForm() {
  const [tab, setTab] = useState<Tab>("text");

  return (
    <div className="flex flex-1 flex-col">
      <div
        role="tablist"
        aria-label="What are you adding?"
        className="mt-6 grid grid-cols-3 gap-1 rounded-xl bg-surface p-1"
      >
        {tabs.map((t) => {
          const on = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={on}
              aria-controls="add-panel"
              onClick={() => setTab(t.id)}
              className={`h-11 rounded-lg border-[1.5px] text-[15px] font-bold ${
                on ? "border-line bg-card text-ink" : "border-transparent bg-transparent text-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div id="add-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="flex flex-col">
        {tab === "text" && (
          <>
            <label htmlFor="paste" className="mt-6 font-bold">
              Message
            </label>
            <textarea
              id="paste"
              defaultValue={sampleSharedPost}
              className="mt-2 h-72 resize-none rounded-xl border-[1.5px] border-line bg-card p-3 text-base leading-normal text-ink"
            />
          </>
        )}
        {tab === "link" && (
          <>
            <label htmlFor="link" className="mt-6 font-bold">
              Link
            </label>
            <input
              id="link"
              type="url"
              inputMode="url"
              autoComplete="off"
              defaultValue="https://brightfutures.example/apply"
              className={`mt-2 ${field}`}
            />
            <p className="mt-2 text-sm leading-normal text-muted">
              Some sites, like Google Forms and LinkedIn, don’t let us in. If that happens we’ll ask you to paste
              the text instead.
            </p>
          </>
        )}
        {tab === "shot" && (
          <label className="mt-6 flex h-58 flex-col items-center justify-center gap-2 rounded-card border-[1.5px] border-dashed border-line bg-card text-[17px] font-bold text-ink hover:bg-surface">
            <ImageIcon />
            Choose screenshots
            <span className="text-sm font-normal text-muted">Up to 3 images of the same post</span>
            <input type="file" accept="image/*" multiple className="sr-only" />
          </label>
        )}
      </div>

      <p className="mt-4 text-sm leading-normal text-muted">
        On Android it’s quicker from WhatsApp: hold the message, tap Share, then pick Oya Apply.
      </p>

      <Link href="/add/confirm" className={`mt-auto ${primaryButton}`}>
        Read it for me
      </Link>
    </div>
  );
}
