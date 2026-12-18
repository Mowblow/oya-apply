import type { Metadata } from "next";
import { Suspense } from "react";
import { BackLink } from "@/components/ui/BackLink";
import { AppShell } from "@/components/AppShell";
import { h1 } from "@/components/ui/styles";
import { getSession } from "@/lib/data";
import { ProfileForm } from "./ProfileForm";

export const metadata: Metadata = { title: "Your profile" };

export default function ProfilePage() {
  return (
    <AppShell current="profile">
      <BackLink href="/tracker">Tracker</BackLink>
      <h1 className={`mt-3 ${h1}`}>Your profile</h1>
      <p className="mt-2 leading-normal text-muted">
        We compare this with each opportunity’s rules. Anything you leave empty shows as “Not sure”.
      </p>
      <Suspense fallback={<div aria-busy="true" className="mt-6 min-h-[50dvh] rounded-card bg-surface" />}>
        <ProfileContent />
      </Suspense>
    </AppShell>
  );
}

async function ProfileContent() {
  const { profile } = await getSession();
  return <ProfileForm profile={profile} />;
}
