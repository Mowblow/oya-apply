"use client";

import { useState } from "react";
import { ExternalIcon } from "@/components/ui/icons";
import { Swoosh } from "@/components/ui/Swoosh";
import { h2, primaryButton } from "@/components/ui/styles";
import type { Opportunity } from "@/lib/sample-data";

const countdownBg: Record<Opportunity["urgency"], string> = {
  urgent: "bg-urgent",
  soon: "bg-surface",
  later: "bg-surface",
  unknown: "bg-check",
  applied: "bg-done-bg",
};

export function DetailStatus({ opp }: { opp: Opportunity }) {
  const [applied, setApplied] = useState(opp.applied);

  return (
    <div className="flex flex-1 flex-col">
      {applied ? (
        <div role="status" className="mt-6 rounded-card bg-done-bg p-5">
          <div className="font-display text-[26px] leading-[1.15] font-extrabold">
            You <Swoosh thick>applied.</Swoosh>
          </div>
          <div className="mt-3 text-done">We’ve stopped the reminders for this one.</div>
        </div>
      ) : (
        <div className={`mt-6 flex items-center gap-4 rounded-card p-5 ${countdownBg[opp.urgency]}`}>
          <span className="font-display text-6xl leading-none font-extrabold tabular-nums">
            {opp.daysLeft ?? "?"}
          </span>
          <div>
            <div className="text-[19px] font-bold">
              {opp.daysLeft === null ? "no deadline yet" : opp.daysLeft === 1 ? "day left" : "days left"}
            </div>
            <div className="mt-0.5">{opp.daysLeft === null ? "Add the date so we can remind you" : `Closes ${opp.closesFull}`}</div>
          </div>
        </div>
      )}

      <section className="mt-6">
        <h2 className={h2}>What you get</h2>
        <p className="mt-1 leading-normal">{opp.benefit}</p>
      </section>
      <section className="mt-4">
        <h2 className={h2}>Next reminder</h2>
        <p className="mt-1 leading-normal">{applied ? "None. This one’s done." : opp.nextReminder}</p>
      </section>

      <div className="mt-auto flex flex-col gap-2 pt-8">
        <a href={opp.applyUrl} target="_blank" rel="noopener noreferrer" className={primaryButton}>
          Open the application <ExternalIcon />
        </a>
        <button
          type="button"
          onClick={() => setApplied(!applied)}
          className="h-14 rounded-xl border-[1.5px] border-done bg-bg text-[17px] font-bold text-done hover:bg-surface"
        >
          {applied ? "Undo: I haven’t applied yet" : "I’ve applied"}
        </button>
      </div>
    </div>
  );
}
