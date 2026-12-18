"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ReadingPost, ReadQueued } from "@/components/ReadingPost";
import { ImageIcon } from "@/components/ui/icons";
import { field, primaryButton } from "@/components/ui/styles";
import { DRAFT_KEY } from "@/lib/client-api";
import { shrinkImage } from "@/lib/images";
import { readPost, type ReadStep } from "@/lib/read-client";

type Tab = "text" | "link" | "screenshot";
const tabs: { id: Tab; label: string }[] = [
  { id: "text", label: "Text" },
  { id: "link", label: "Link" },
  { id: "screenshot", label: "Screenshot" },
];

export function AddForm() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("text");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<ReadStep | null>(null);
  const [queued, setQueued] = useState<string | null>(null);

  const ready =
    tab === "text"
      ? text.trim().length > 0
      : tab === "link"
        ? url.trim().length > 0
        : files.length > 0;

  async function read() {
    setBusy(true);
    setStep(null);
    setError(null);
    let body: Record<string, unknown> = { type: tab };
    if (tab === "text") body.text = text;
    if (tab === "link") body.url = url;
    if (tab === "screenshot") {
      try {
        body = { type: tab, images: await Promise.all(files.map(shrinkImage)) };
      } catch {
        setBusy(false);
        return setError(
          "We couldn’t open one of those images. Try a PNG or JPG screenshot.",
        );
      }
    }
    const res = await readPost(body, setStep);
    if (res.kind === "queued") return setQueued(res.message);
    if (res.kind === "error") {
      setBusy(false);
      setError(res.error);
      if (res.needsPaste) setTab("text");
      return;
    }
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(res.draft));
    router.push("/add/confirm");
  }

  if (queued) return <ReadQueued message={queued} />;
  if (busy) return <ReadingPost step={step} withPage={tab === "link"} />;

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
              className={`min-h-11 rounded-lg border-[1.5px] px-1 text-base font-bold ${
                on
                  ? "border-line bg-card text-ink"
                  : "border-transparent bg-transparent text-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-surface p-3 leading-normal font-bold"
        >
          {error}
        </p>
      )}

      <div
        id="add-panel"
        role="tabpanel"
        aria-labelledby={`tab-${tab}`}
        className="flex flex-col"
      >
        {tab === "text" && (
          <>
            <label htmlFor="paste" className="mt-6 font-bold">
              Message
            </label>
            <textarea
              id="paste"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste the whole WhatsApp message or post here"
              className="mt-2 min-h-[clamp(14rem,40dvh,28rem)] resize-y rounded-xl border-[1.5px] border-line bg-card p-3 text-base leading-normal text-ink placeholder:text-muted"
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
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://"
              className={`mt-2 ${field} placeholder:text-muted`}
            />
            <p className="mt-2 leading-normal text-muted">
              Some sites, like Google Forms and LinkedIn, don’t let us in. If
              that happens we’ll ask you to paste the text instead.
            </p>
          </>
        )}
        {tab === "screenshot" && (
          <>
            <label className="mt-6 flex min-h-[clamp(12rem,30dvh,18rem)] flex-col items-center justify-center gap-2 rounded-card border-[1.5px] border-dashed border-line bg-card p-4 text-center text-lg font-bold text-ink hover:bg-surface">
              <ImageIcon />
              {files.length
                ? `${files.length} of 3 chosen. Tap to change`
                : "Choose screenshots"}
              <span className="font-normal text-muted">
                Up to 3 images of the same post
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={(e) => {
                  const list = Array.from(e.target.files ?? []);
                  if (list.length > 3)
                    setError(
                      "Choose up to 3 screenshots. We kept the first 3.",
                    );
                  else setError(null);
                  setFiles(list.slice(0, 3));
                  // Reset so choosing the same file again still fires onChange.
                  e.target.value = "";
                }}
              />
            </label>
            {files.length > 0 && (
              <ul className="mt-2 flex flex-col gap-1 text-muted">
                {files.map((f) => (
                  <li key={f.name + f.size} className="truncate">
                    {f.name}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>

      <p className="mt-4 leading-normal text-muted">
        On Android it’s quicker from WhatsApp: hold the message, tap Share, then
        pick Oya Apply.
      </p>

      {/* Phones: stuck to the bottom, in thumb reach. Bigger screens: right under the form. */}
      <div className="sticky bottom-0 z-10 bleed-page mt-auto bg-bg px-page pt-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:static md:mx-0 md:mt-6 md:bg-transparent md:px-0 md:pt-0 md:pb-0">
        <button
          type="button"
          onClick={read}
          disabled={!ready}
          className={`w-full ${primaryButton} disabled:cursor-not-allowed disabled:bg-line disabled:text-muted`}
        >
          Read it for me
        </button>
      </div>
    </div>
  );
}
