import type { Metadata } from "next";
import { Suspense } from "react";
import { ReadingPost } from "@/components/ReadingPost";
import { AppShell } from "@/components/AppShell";
import { ShareClient } from "./ShareClient";

export const metadata: Metadata = { title: "Reading the post" };

// A · Shared from WhatsApp: the Android share sheet opens /share?title=…&text=…&url=…
export default function SharePage() {
  return (
    <AppShell current="add">
      <Suspense fallback={<ReadingPost />}>
        <ShareClient />
      </Suspense>
    </AppShell>
  );
}
