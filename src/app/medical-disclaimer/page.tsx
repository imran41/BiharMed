// [DRAFT - needs lawyer review]
import type { Metadata } from "next";
import { getLegalDocumentBySlug } from "@/lib/legal-drafts";
import { LegalPageView } from "@/components/compliance/legal-page-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Medical Disclaimer (Draft)",
  description:
    "Draft Medical Disclaimer for BiharMed healthcare discovery listings.",
  alternates: { canonical: "/medical-disclaimer" },
};

export default async function MedicalDisclaimerPage() {
  const doc = await getLegalDocumentBySlug("medical-disclaimer");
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
