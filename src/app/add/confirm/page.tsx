import type { Metadata } from "next";
import { ConfirmClient } from "./ConfirmClient";

export const metadata: Metadata = { title: "Is this right?" };

// 5 · Check & save
export default function ConfirmPage() {
  return <ConfirmClient />;
}
