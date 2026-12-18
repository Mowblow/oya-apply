// Client side of POST /api/extract: reads the NDJSON progress stream.
import type { OpportunityDraft } from "@/lib/types";

export type ReadStep = "opening" | "reading" | "checking";
export type ReadResult =
  | { kind: "draft"; draft: OpportunityDraft }
  | { kind: "queued"; id: string; message: string }
  | { kind: "error"; error: string; needsPaste?: boolean; limit?: boolean };

export const STEP_LABEL: Record<ReadStep, string> = {
  opening: "Opening the page…",
  reading: "Reading the post…",
  checking: "Checking if you qualify…",
};

export async function readPost(body: Record<string, unknown>, onStep: (s: ReadStep) => void): Promise<ReadResult> {
  let res: Response;
  try {
    res = await fetch("/api/extract", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    return { kind: "error", error: "You seem to be offline. Check your connection and try again." };
  }
  if (!res.ok || !res.body) {
    const j = await res.json().catch(() => ({}));
    return { kind: "error", error: j.error ?? "Something went wrong. Please try again.", needsPaste: j.needsPaste, limit: j.limit };
  }

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buf = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (value) buf += value;
      const lines = buf.split("\n");
      buf = done ? "" : lines.pop()!;
      for (const line of lines) {
        if (!line.trim()) continue;
        const e = JSON.parse(line);
        if (e.type === "step") onStep(e.step);
        else if (e.type === "done") return { kind: "draft", draft: e.draft };
        else if (e.type === "queued") return { kind: "queued", id: e.id, message: e.message };
        else if (e.type === "error") return { kind: "error", error: e.error, needsPaste: e.needsPaste };
      }
      if (done) break;
    }
  } catch {
    return { kind: "error", error: "The connection dropped while reading. Please try again." };
  }
  return { kind: "error", error: "Something went wrong. Please try again." };
}
