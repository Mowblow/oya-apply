"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { primaryButton } from "@/components/ui/styles";

export function GoogleSignInButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    setBusy(true);
    setError(null);
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Lagos";
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?tz=${encodeURIComponent(tz)}` },
    });
    if (error) {
      setBusy(false);
      setError("Couldn’t open Google sign-in. Please try again.");
    }
  }

  return (
    <>
      {error && (
        <p role="alert" className="rounded-xl bg-surface p-3 font-bold">
          {error}
        </p>
      )}
      <button type="button" onClick={signIn} disabled={busy} className={primaryButton}>
        {busy ? "Opening Google…" : "Continue with Google"}
      </button>
    </>
  );
}
