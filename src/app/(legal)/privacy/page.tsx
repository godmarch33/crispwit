import { LegalPage } from "@/components/legal/LegalPage";
import { PRIVACY } from "@/content/legal/privacy";
import { legalMetadata } from "../metadata";

export const metadata = legalMetadata(PRIVACY, "/privacy");

export default function PrivacyPage() {
  return <LegalPage content={PRIVACY} />;
}
