import Link from "next/link";
import { ShieldCheck, Mail, Clock, Lock } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PrivacyDataClient } from "@/components/compliance/privacy-data-client";

export const dynamic = "force-dynamic";

export default async function PrivacyDataPage() {
  const session = await auth();
  if (session?.user) {
    return <PrivacyDataClient />;
  }

  const config = await prisma.platformConfig.findUnique({
    where: { id: "global" },
    select: {
      grievanceOfficerName: true,
      grievanceOfficerEmail: true,
      grievanceResponseTime: true,
    },
  });

  const officerName = config?.grievanceOfficerName || "BiharMed Grievance Officer";
  const officerEmail = config?.grievanceOfficerEmail || "grievance@biharmed.com";
  const responseTime = config?.grievanceResponseTime || "Within 72 hours (max 30 days)";

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-blue-50 p-2.5 text-[#28328C]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#28328C]">Privacy &amp; Data Controls</h1>
            <p className="mt-1 text-sm text-slate-600">
              View the personal data stored in your BiharMed account, manage or withdraw consent,
              download a JSON copy of your data, or request account and data deletion.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-2.5">
            <Lock className="h-5 w-5 text-[#28328C] shrink-0 mt-0.5" />
            <div className="text-sm text-slate-700">
              <p className="font-semibold text-[#28328C]">Sign in to access your personal data</p>
              <p className="text-xs text-slate-600 mt-0.5">
                For your security, you must be signed in to view, export, or delete your account records.
              </p>
            </div>
          </div>
          <Link
            href="/login?callbackUrl=/privacy-data"
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#28328C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e266d]"
          >
            Sign In to Manage Data
          </Link>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
          <h2 className="font-bold text-slate-900">Grievance Officer Contact</h2>
          <p className="text-xs text-slate-600">
            For any privacy questions, consent withdrawal, or data deletion inquiries without an account:
          </p>
          <div className="flex flex-wrap gap-4 text-xs text-slate-700 pt-1">
            <span className="font-semibold">{officerName}</span>
            <span className="inline-flex items-center gap-1">
              <Mail className="h-3.5 w-3.5 text-[#14BEF0]" />
              <a href={`mailto:${officerEmail}`} className="text-[#28328C] underline">
                {officerEmail}
              </a>
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-emerald-600" />
              Response time: {responseTime}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-xs text-[#28328C] font-medium pt-1">
          <Link href="/privacy" className="hover:underline">Privacy Policy</Link>
          <Link href="/terms" className="hover:underline">Terms of Use</Link>
          <Link href="/grievance-redressal" className="hover:underline">Grievance Redressal</Link>
        </div>
      </div>
    </div>
  );
}
