import type { Metadata } from "next";
import type { LegalDocument } from "@/lib/legal";

/** A legal page's title, description and canonical address, from its content. */
export function legalMetadata(content: LegalDocument, path: string): Metadata {
  return { title: content.title, description: content.description, alternates: { canonical: path } };
}
