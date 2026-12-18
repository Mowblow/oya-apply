"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { field, outlineButton, primaryButton, quietButton } from "@/components/ui/styles";

const ERRORS: Record<string, string> = {
  signin: "That sign-in didn’t work. Please try again.",
  link: "That sign-in link has expired or was already used. Ask for a new one below.",
  profile: "We couldn’t set up your account. Please try again.",
};

const tz = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Lagos";

export function SignInPanel({ appUrl }: { appUrl: string }) {
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(() => ERRORS[params.get("error") ?? ""] ?? null);
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [busy, setBusy] = useState<"google" | "email" | null>(null);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  // Built on click (window isn't available during server rendering).
  const callbackUrl = () =>
    `${(appUrl || window.location.origin).replace(/\/+$/, "")}/auth/callback?tz=${encodeURIComponent(tz())}`;

  async function google() {
    setBusy("google");
    setError(null);
    const { error } = await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: callbackUrl() } });
    if (error) {
      setBusy(null);
      setError("Couldn’t open Google sign-in. Please try again.");
    }
  }

  async function sendLink(to: string) {
    const address = to.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setError("Enter your email address, like ada@gmail.com.");
      return;
    }
    setBusy("email");
    setError(null);
    const { error } = await createClient().auth.signInWithOtp({
      email: address,
      options: { emailRedirectTo: callbackUrl(), shouldCreateUser: true },
    });
    setBusy(null);
    if (error) {
      const tooMany = error.status === 429 || /rate|seconds/i.test(error.message);
      setError(tooMany ? "Too many tries. Wait a minute, then send it again." : "We couldn’t send the link. Check the address and try again.");
      if (tooMany) setWait(60);
      return;
    }
    setSentTo(address);
    setWait(60);
  }

  if (sentTo) {
    return (
      <div className="flex flex-col gap-3">
        <div role="status" className="rounded-card bg-surface p-4">
          <p className="font-display text-[22px] leading-tight font-extrabold">Check your email for a sign-in link</p>
          <p className="mt-2 leading-normal text-muted">
            We sent it to <b className="font-bold break-all text-ink">{sentTo}</b>. Open it on this phone. If you can’t see
            it, check Spam.
          </p>
        </div>
        {error && (
          <p role="alert" className="rounded-xl bg-surface p-3 font-bold">
            {error}
          </p>
        )}
        <button type="button" onClick={() => sendLink(sentTo)} disabled={wait > 0 || busy !== null} className={`${outlineButton} disabled:text-muted`}>
          {busy === "email" ? "Sending…" : wait > 0 ? `Send again in ${wait}s` : "Send again"}
        </button>
        <button
          type="button"
          onClick={() => {
            setSentTo(null);
            setError(null);
          }}
          className={`${quietButton} text-ink`}
        >
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <p role="alert" className="rounded-xl bg-surface p-3 leading-normal font-bold">
          {error}
        </p>
      )}
      <button type="button" onClick={google} disabled={busy !== null} className={primaryButton}>
        {busy === "google" ? "Opening Google…" : "Continue with Google"}
      </button>
      <form
        className="mt-2 flex flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          sendLink(email);
        }}
      >
        <label htmlFor="email" className="font-bold">
          Or use your email
        </label>
        <input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className={`${field} placeholder:text-muted`}
        />
        <button type="submit" disabled={busy !== null || wait > 0} className={outlineButton}>
          {busy === "email" ? "Sending…" : wait > 0 ? `Wait ${wait}s` : "Email me a sign-in link"}
        </button>
      </form>
    </div>
  );
}
