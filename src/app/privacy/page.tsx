// [DRAFT - needs lawyer review]
import type { Metadata } from "next";
import { getLegalDocumentBySlug } from "@/lib/legal-drafts";
import { LegalPageView } from "@/components/compliance/legal-page-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy (Draft)",
  description:
    "Draft Privacy Policy explaining what data BiharMed collects, why, and how users can manage consent or request deletion.",
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const doc = await getLegalDocumentBySlug("privacy");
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
