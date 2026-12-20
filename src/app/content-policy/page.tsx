import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

// [DRAFT - needs lawyer review]
export const metadata: Metadata = {
  title: "Listing Content Policy",
  description:
    "BiharMed healthcare listing content and advertising guidelines for doctors, clinics, hospitals, labs, and pharmacies.",
  alternates: { canonical: "/content-policy" },
};

const NOT_ALLOWED = [
  {
    title: "Guaranteed Cure or 100% Success Claims",
    examples:
      'Phrases like "100% cure", "guaranteed cure", "permanent cure", "100% सफलता", or "पक्का इलाज".',
  },
  {
    title: "Miracle or Secret Treatments",
    examples:
      'Claims of "miracle cure", "magic remedy", "secret formula", "चमत्कारी इलाज", or "गुप्त इलाज".',
  },
  {
    title: "Misleading Before / After Claims",
    examples:
      'Exaggerated "before and after" transformation promises or unverified outcome guarantees.',
  },
  {
    title: "Price Comparisons or Superiority Claims",
    examples:
      'Claims like "Best doctor in Patna", "#1 clinic in Bihar", "cheaper than other doctors", or attacking competitors.',
  },
  {
    title: "Banned or Prescription-Only Product Promotion",
    examples:
      "Advertising prescription-only medicines (Schedule H/H1/X), banned drugs, or unapproved remedies.",
  },
  {
    title: "Treatment Outcome Testimonials on Doctor Profiles",
    examples:
      "Patient stories claiming a doctor cured a specific disease. Reviews on BiharMed are limited to clinic experience (wait time, staff behaviour, cleanliness).",
  },
];

const ALLOWED = [
  "Factual qualifications (e.g., MBBS, MD, MS, BHMS, BUMS, BDS)",
  "Medical/Council registration number and years of experience",
  "Clinic/hospital address, consultation timings, and consultation fee range",
  "Factual list of services, diagnostic tests, and facilities available",
  "Accurate contact phone number and appointment availability",
];

export default function ContentPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-6">
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
        <div>
          <p className="font-semibold">[DRAFT - needs lawyer review]</p>
          <p className="text-xs text-amber-800 mt-0.5">
            This listing content policy is a draft prepared for legal review prior to final publication.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <header className="border-b border-slate-100 pb-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#28328C]">
            BiharMed Listing Content &amp; Advertising Policy
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            To keep patient information factual, safe, and trustworthy, all doctor, clinic, hospital,
            diagnostic, and pharmacy listings (including Sponsored and Featured listings) must follow these rules.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <XCircle className="h-5 w-5 text-rose-600" />
            What Is NOT Allowed
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {NOT_ALLOWED.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-rose-100 bg-rose-50/50 p-4 space-y-1"
              >
                <h3 className="text-sm font-bold text-rose-900">{item.title}</h3>
                <p className="text-xs text-rose-800 leading-relaxed">{item.examples}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            What You Should Include (Factual Information Only)
          </h2>
          <ul className="space-y-2 rounded-xl border border-emerald-100 bg-emerald-50/40 p-4 text-sm text-slate-700 list-disc pl-8">
            {ALLOWED.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 space-y-2">
          <h2 className="font-bold text-slate-900">Automatic Review &amp; Reporting</h2>
          <p className="text-xs leading-relaxed">
            When you create or update a listing, BiharMed automatically scans descriptions, services, and
            offers for restricted English and Hindi phrases. If a restricted phrase is detected, your listing
            is saved as <strong>NEEDS_REVIEW</strong> and placed in the admin moderation queue until reviewed.
            Patients and visitors can also report any listing using the <strong>Report this listing</strong> button.
          </p>
          <p className="text-xs">
            Questions? See our{" "}
            <Link href="/terms" className="text-[#28328C] font-semibold underline">
              Terms of Use
            </Link>{" "}
            or{" "}
            <Link href="/grievance-redressal" className="text-[#28328C] font-semibold underline">
              Grievance Redressal
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
