import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Screen } from "@/components/ui/Screen";
import { h1 } from "@/components/ui/styles";
import { getSession } from "@/lib/data";
import { OnboardingForm } from "./OnboardingForm";

export const metadata: Metadata = { title: "About you" };

// First sign-in: "About you", then the email setup screen.
export default function OnboardingPage() {
  return (
    <Screen className="px-6 pt-10 pb-8">
      <p className="text-muted">Step 1 of 2</p>
      <h1 className={`mt-2 ${h1}`}>About you</h1>
      <p className="mt-2 text-[17px] leading-normal text-muted">So we know what to call you and when to send reminders.</p>
      <Suspense fallback={<div aria-busy="true" className="mt-6 h-96 rounded-card bg-surface" />}>
        <Content />
      </Suspense>
    </Screen>
  );
}

async function Content() {
  const { profile } = await getSession({ allowNotOnboarded: true });
  if (profile.onboarded) redirect("/tracker");
  return <OnboardingForm profile={profile} />;
}
