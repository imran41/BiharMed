import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms and Conditions governing the use of the BiharMed Healthcare Local Search Directory.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10 space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Legal &amp; Compliance
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-[#28328C]">
            Terms &amp; Conditions
          </h1>
          <p className="mt-2 text-xs text-slate-500">
            Last updated: December 9, 2026
          </p>
        </div>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-lg font-bold text-slate-900">1. Platform Role</h2>
          <p>
            BiharMed is a local healthcare business discovery directory connecting users with doctors, clinics, hospitals, diagnostic centres, pathology labs, pharmacies, physiotherapy centres, and veterinary clinics. BiharMed does not provide medical advice, diagnosis, or emergency healthcare services. In a medical emergency, contact local emergency services immediately.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-lg font-bold text-slate-900">2. User &amp; Customer Responsibilities</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Provide accurate contact details when submitting enquiries, callback requests, or 5-minute appointment slot requests.</li>
            <li>Submit honest, respectful, and first-hand reviews. Duplicate, spam, or defamatory reviews may be moderated or removed.</li>
            <li>Do not attempt to bypass rate limits, authentication checks, or platform security controls.</li>
          </ul>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-lg font-bold text-slate-900">3. Healthcare Business Listings &amp; Verification</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Business owners must hold valid medical registrations or clinical establishment licenses for the services listed.</li>
            <li>Verified badges are granted only after administrator review of submitted credentials.</li>
            <li>Business owners may only access and manage listings they own.</li>
          </ul>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-lg font-bold text-slate-900">4. Sponsored Placements &amp; Payments</h2>
          <p>
            BiharMed offers Free, Premium, and Sponsored listing tiers, Lead Credit packages, and Sponsored Search Campaigns processed via Razorpay with server-side signature verification. Sponsored and Featured placements are always clearly labeled and never alter organic star ratings or fabricate reviews.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-lg font-bold text-slate-900">5. Limitation of Liability</h2>
          <p>
            While BiharMed strives to keep clinic hours, consultation fees, and location coordinates accurate, healthcare providers are solely responsible for their clinical care, pricing, and availability.
          </p>
        </section>

        <div className="border-t border-slate-200 pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <Link href="/privacy" className="font-semibold text-blue-700 hover:underline">
            Read our Privacy Policy →
          </Link>
          <Link href="/" className="hover:text-slate-800">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
