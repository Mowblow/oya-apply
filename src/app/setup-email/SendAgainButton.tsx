"use client";

import { useState } from "react";
import { api } from "@/lib/client-api";
import { quietButton } from "@/components/ui/styles";

export function SendAgainButton() {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  async function send() {
    setState("sending");
    const res = await api("/api/test-email", { body: {} });
    setState(res.error ? "error" : "sent");
  }
  const label = { idle: "Send it again", sending: "Sending…", sent: "Sent", error: "Try again" }[state];
  return (
    <button type="button" onClick={send} disabled={state === "sending"} aria-live="polite" className={`${quietButton} text-ink`}>
      {label}
    </button>
  );
}
