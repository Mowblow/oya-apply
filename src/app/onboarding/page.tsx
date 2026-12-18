import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AppPreview } from "@/components/AppPreview";
import { SplitScreen } from "@/components/SplitScreen";
import { h1 } from "@/components/ui/styles";
import { getSession } from "@/lib/data";
import { OnboardingForm } from "./OnboardingForm";

export const metadata: Metadata = { title: "About you" };

// First sign-in: "About you", then the email setup screen.
export default function OnboardingPage() {
  return (
    <SplitScreen
      step={{ n: 1, of: 2 }}
      preview={<AppPreview plain />}
      aside={
        <>
          <h1 className={h1}>About you</h1>
          <p className="mt-2 text-lg leading-normal text-muted">
            So we know what to call you and when to send reminders.
          </p>
        </>
      }
    >
      <Suspense
        fallback={
          <div
            aria-busy="true"
            className="mt-6 min-h-[50dvh] rounded-card bg-surface lg:mt-0"
          />
        }
      >
        <Content />
      </Suspense>
    </SplitScreen>
  );
}

async function Content() {
  const { profile } = await getSession({ allowNotOnboarded: true });
  if (profile.onboarded) redirect("/tracker");
  return <OnboardingForm profile={profile} />;
}
