import type { Metadata } from "next";
import { TodayView } from "@/components/challenge/TodayView";

export const metadata: Metadata = { title: "Today" };

export default function TodayPage() {
  return <TodayView />;
}
