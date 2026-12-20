// [DRAFT - needs lawyer review]
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export function LegalPageView({
  title,
  version,
  updatedAt,
  isDraft,
  content,
  extra,
}: {
  title: string;
  version: string;
  updatedAt: Date | string;
  isDraft: boolean;
  content: string;
  extra?: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10 space-y-6">
        {isDraft && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <strong>[DRAFT - needs lawyer review]:</strong> This document is a draft
              compliance template for technical readiness and should be reviewed by legal
              counsel before production launch.
            </div>
          </div>
        )}

        <div className="border-b border-slate-100 pb-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#14BEF0]">
            Legal &amp; DPDP Notice • Version {version}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-[#28328C]">{title}</h1>
          <p className="mt-2 text-xs text-slate-500">
            Last updated:{" "}
            {new Date(updatedAt).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </p>
        </div>

        <div className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
          {content}
        </div>

        {extra}

        <div className="border-t border-slate-100 pt-4 flex flex-wrap gap-4 text-xs text-slate-600">
          <Link href="/privacy-data" className="font-semibold text-[#14BEF0] hover:underline">
            Manage Privacy &amp; Data
          </Link>
          <Link href="/privacy" className="hover:underline">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:underline">
            Terms of Use
          </Link>
          <Link href="/medical-disclaimer" className="hover:underline">
            Medical Disclaimer
          </Link>
          <Link href="/refund-policy" className="hover:underline">
            Refund Policy
          </Link>
          <Link href="/grievance-redressal" className="hover:underline">
            Grievance Redressal
          </Link>
        </div>
      </div>
    </div>
  );
}
