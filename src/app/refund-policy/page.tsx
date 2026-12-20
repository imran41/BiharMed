// [DRAFT - needs lawyer review]
import type { Metadata } from "next";
import { getLegalDocumentBySlug } from "@/lib/legal-drafts";
import { LegalPageView } from "@/components/compliance/legal-page-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy (Draft)",
  description:
    "Draft Refund and Cancellation Policy for BiharMed appointment bookings and healthcare listings.",
  alternates: { canonical: "/refund-policy" },
};

export default async function RefundPolicyPage() {
  const doc = await getLegalDocumentBySlug("refund-policy");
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
