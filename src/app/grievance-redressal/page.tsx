// [DRAFT - needs lawyer review]
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getLegalDocumentBySlug } from "@/lib/legal-drafts";
import { LegalPageView } from "@/components/compliance/legal-page-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Grievance Redressal (Draft)",
  description:
    "Grievance Officer contact details and data protection redressal process for BiharMed.",
  alternates: { canonical: "/grievance-redressal" },
};

export default async function GrievanceRedressalPage() {
  const [doc, config] = await Promise.all([
    getLegalDocumentBySlug("grievance-redressal"),
    prisma.platformConfig
      .findUnique({
        where: { id: "default" },
        select: {
          grievanceOfficerName: true,
          grievanceOfficerEmail: true,
          grievanceResponseTime: true,
        },
      })
      .catch(() => null),
  ]);

  const officer = config || {
    grievanceOfficerName: "Grievance Officer (Draft)",
    grievanceOfficerEmail: "grievance@biharmed.com",
    grievanceResponseTime: "Within 48 business hours",
  };

  return (
    <LegalPageView
      title={doc.title}
      version={doc.version}
      updatedAt={doc.updatedAt}
      isDraft={doc.isDraft}
      content={doc.content}
      extra={
        <div className="rounded-xl border border-slate-200 bg-[#F5F7FA] p-4 text-sm space-y-1">
          <h2 className="font-bold text-[#28328C]">Designated Grievance Contact</h2>
          <p>
            <strong>Officer:</strong> {officer.grievanceOfficerName}
          </p>
          <p>
            <strong>Email:</strong>{" "}
            <a
              href={`mailto:${officer.grievanceOfficerEmail}`}
              className="text-[#14BEF0] underline"
            >
              {officer.grievanceOfficerEmail}
            </a>
          </p>
          <p>
            <strong>Response Time:</strong> {officer.grievanceResponseTime}
          </p>
        </div>
      }
    />
  );
}
