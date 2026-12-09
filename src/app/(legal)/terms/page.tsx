import { LegalPage } from "@/components/legal/LegalPage";
import { TERMS } from "@/content/legal/terms";
import { legalMetadata } from "../metadata";

export const metadata = legalMetadata(TERMS, "/terms");

export default function TermsPage() {
  return <LegalPage content={TERMS} />;
}
