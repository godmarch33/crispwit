import type { Metadata } from "next";
import { ChallengeFlow } from "@/components/challenge/ChallengeFlow";

export const metadata: Metadata = { title: "Today's challenge" };

export default function ChallengePage() {
  return <ChallengeFlow />;
}
