// [DRAFT - needs lawyer review]
import { prisma } from "@/lib/prisma";

export const DPDP_CONSENT_TEXT_VERSION = "1.0-draft";

export interface LegalDraftDefault {
  slug: string;
  title: string;
  version: string;
  isDraft: boolean;
  content: string;
}

export const DEFAULT_LEGAL_DRAFTS: Record<string, LegalDraftDefault> = {
  privacy: {
    slug: "privacy",
    title: "Privacy Policy",
    version: "1.0-draft",
    isDraft: true,
    content: `[DRAFT - needs lawyer review]

1. Information We Collect
We collect only the minimum information needed to connect patients with healthcare providers:
- Patient / User Details: Name, mobile number, optional email address, and optional short booking reason (do not enter medical history, diagnoses, or Aadhaar).
- Doctor / Clinic Details: Name, clinic/hospital address, contact number, medical registration number, and schedule timings.
- Technical Logs: Hashed IP addresses for security, rate-limiting, and consent verification.

2. Why We Use Your Data & Who Sees It
- Booking & Enquiries: Shared only with the specific doctor, clinic, or hospital you choose, and authorized BiharMed administrators for support and moderation.
- Reminders (Optional): Used to send appointment confirmations or updates via SMS, WhatsApp, or email if you opt in.
- Marketing (Optional): Used only if you separately opt in. You can book appointments without opting in to marketing.

3. Retention & Your Rights (DPDP Act 2023 Readiness Draft)
You can view your stored data, withdraw consent for any purpose, download your data as JSON, or request account & data deletion anytime from your Privacy & Data page (/privacy-data). Upon deletion, personal identifiers are anonymized while keeping anonymized statistical counts where required.`,
  },
  terms: {
    slug: "terms",
    title: "Terms of Use",
    version: "1.0-draft",
    isDraft: true,
    content: `[DRAFT - needs lawyer review]

1. Platform Role
BiharMed is a local healthcare discovery directory connecting patients with doctors, clinics, hospitals, diagnostic centres, and pharmacies. BiharMed does not provide medical advice, diagnosis, or emergency care.

2. User Responsibilities
- Provide accurate contact details when creating an account or booking an appointment slot.
- Do not enter sensitive medical diagnoses, test reports, or Aadhaar numbers into booking notes.
- For patients under 18, a parent or legal guardian must submit the booking and provide guardian consent.

3. Healthcare Provider Responsibilities
Doctors and healthcare businesses are solely responsible for maintaining valid medical registrations, accurate clinic addresses, fee information, and consultation schedules.`,
  },
  "medical-disclaimer": {
    slug: "medical-disclaimer",
    title: "Medical Disclaimer",
    version: "1.0-draft",
    isDraft: true,
    content: `[DRAFT - needs lawyer review]

1. Not Medical Advice
Information listed on BiharMed (including doctor profiles, specialties, consultation fees, and user reviews) is for general discovery and informational purposes only and does not constitute medical advice, diagnosis, or treatment.

2. Emergency Notice
BiharMed is not an emergency service. In case of a medical emergency, immediately visit the nearest hospital emergency department or call local emergency services (108 / 112 in India).

3. Independent Providers
Doctors, clinics, and diagnostic centres listed on BiharMed are independent practitioners. Always verify qualifications and follow clinical advice given directly by your treating physician.`,
  },
  "refund-policy": {
    slug: "refund-policy",
    title: "Refund & Cancellation Policy",
    version: "1.0-draft",
    isDraft: true,
    content: `[DRAFT - needs lawyer review]

1. Patient Appointment Bookings
Booking an appointment slot on BiharMed is currently free for patients. Patients may cancel or reschedule slots directly from My Appointments (/my-appointments). Any consultation fee is paid directly to the clinic/doctor as per their clinic policy.

2. Healthcare Business Subscriptions (Future / When Enabled)
When paid listing or promotional packages are enabled in the future, subscription billing cycles, renewal terms, and eligible refund windows will be governed by the plan terms displayed at checkout and applicable Indian law.`,
  },
  "grievance-redressal": {
    slug: "grievance-redressal",
    title: "Grievance Redressal Policy",
    version: "1.0-draft",
    isDraft: true,
    content: `[DRAFT - needs lawyer review]

1. How to Raise a Privacy or Platform Grievance
If you have concerns regarding personal data, consent withdrawal, data deletion, or inaccurate listings, you may contact our designated Grievance Officer listed below or use your Privacy & Data dashboard (/privacy-data).

2. Resolution Process
- Acknowledgement and review within the published response window.
- You may request correction, consent withdrawal, JSON export, or account anonymization/deletion at any time.`,
  },
};

export async function getLegalDocumentBySlug(slug: string) {
  const fallback = DEFAULT_LEGAL_DRAFTS[slug] || DEFAULT_LEGAL_DRAFTS.privacy;
  try {
    const doc = await prisma.legalDocument.findUnique({ where: { slug } });
    if (doc) {
      return {
        slug: doc.slug,
        title: doc.title,
        version: doc.version,
        isDraft: doc.isDraft,
        content: doc.content,
        updatedAt: doc.updatedAt,
      };
    }
  } catch {
    // Fallback to draft if DB unavailable
  }
  return {
    ...fallback,
    updatedAt: new Date("2026-12-20T00:00:00Z"),
  };
}
