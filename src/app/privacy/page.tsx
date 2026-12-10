import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How BiharMed collects, uses, and protects your personal, enquiry, and location information.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10 space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Trust &amp; Data Protection
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-[#28328C]">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-slate-500">
            Last updated: December 9, 2026
          </p>
        </div>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-lg font-bold text-slate-900">1. Information We Collect</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Account Information:</strong> Name, email address, phone number, role, and consent timestamp when you register.</li>
            <li><strong>Enquiries &amp; Appointments:</strong> Customer name, phone, email, message, and selected 5-minute appointment slot shared with the chosen healthcare business.</li>
            <li><strong>Location Data:</strong> Manual city, locality, or PIN code queries. Browser GPS is strictly optional and only accessed when you click the &quot;Near Me&quot; GPS button.</li>
            <li><strong>Interaction Metrics:</strong> We record Call Now and WhatsApp button clicks separately from verified completed calls.</li>
          </ul>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-lg font-bold text-slate-900">2. How We Use Your Data</h2>
          <p>
            Your information is used to deliver search results, route enquiries and appointment requests to your selected healthcare provider, verify business credentials, prevent spam and duplicate reviews, and maintain security audit logs.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-lg font-bold text-slate-900">3. Security &amp; Access Controls</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Passwords are hashed using bcrypt; sessions are secured with signed tokens.</li>
            <li>Role-based access control ensures business owners can only view enquiries and listings belonging to their own account.</li>
            <li>All user-submitted text is sanitized and validated to protect against XSS and abuse.</li>
          </ul>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-lg font-bold text-slate-900">4. Your Rights &amp; Consent</h2>
          <p>
            You may update your profile details, decline optional GPS permissions without losing manual search access, or contact platform administrators to request account deactivation or data removal.
          </p>
        </section>

        <div className="border-t border-slate-200 pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <Link href="/terms" className="font-semibold text-blue-700 hover:underline">
            Read Terms &amp; Conditions →
          </Link>
          <Link href="/" className="hover:text-slate-800">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
