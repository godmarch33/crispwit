import type { Metadata } from "next";
import { OfflineView } from "@/components/offline/OfflineView";

export const metadata: Metadata = { title: "Offline", robots: { index: false } };

export default function OfflinePage() {
  return <OfflineView />;
}
