import { LegalPage } from "@/components/legal/LegalPage";
import { CONTACT } from "@/content/legal/contact";
import { legalMetadata } from "../metadata";

export const metadata = legalMetadata(CONTACT, "/contact");

export default function ContactPage() {
  return <LegalPage content={CONTACT} />;
}
