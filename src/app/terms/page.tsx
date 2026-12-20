// [DRAFT - needs lawyer review]
import type { Metadata } from "next";
import { getLegalDocumentBySlug } from "@/lib/legal-drafts";
import { LegalPageView } from "@/components/compliance/legal-page-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms of Use (Draft)",
  description:
    "Draft Terms of Use governing the BiharMed healthcare directory and appointment booking platform.",
  alternates: { canonical: "/terms" },
};

export default async function TermsPage() {
  const doc = await getLegalDocumentBySlug("terms");
  return (
    <LegalPageView
      title={doc.title}
      version={doc.version}
      updatedAt={doc.updatedAt}
      isDraft={doc.isDraft}
      content={doc.content}
    />
  );
}
