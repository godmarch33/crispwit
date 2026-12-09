import { LegalPage } from "@/components/legal/LegalPage";
import { REFUNDS } from "@/content/legal/refunds";
import { legalMetadata } from "../metadata";

export const metadata = legalMetadata(REFUNDS, "/refunds");

export default function RefundsPage() {
  return <LegalPage content={REFUNDS} />;
}
