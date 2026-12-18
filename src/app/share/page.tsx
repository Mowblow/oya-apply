import type { Metadata } from "next";
import { Suspense } from "react";
import { ReadingPost } from "@/components/ReadingPost";
import { Screen } from "@/components/ui/Screen";
import { ShareClient } from "./ShareClient";

export const metadata: Metadata = { title: "Reading the post" };

// A · Shared from WhatsApp: the Android share sheet opens /share?title=…&text=…&url=…
export default function SharePage() {
  return (
    <Screen>
      <Suspense fallback={<ReadingPost />}>
        <ShareClient />
      </Suspense>
    </Screen>
  );
}
