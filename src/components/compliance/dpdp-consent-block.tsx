"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export interface DpdpConsentState {
  bookingConsent: boolean;
  remindersConsent: boolean;
  marketingConsent: boolean;
  isMinor: boolean;
  guardianName: string;
  language: "en" | "hi";
}

export function DpdpConsentBlock({
  value,
  onChange,
  mode = "booking",
}: {
  value: DpdpConsentState;
  onChange: (next: DpdpConsentState) => void;
  mode?: "booking" | "signup" | "doctor_signup";
}) {
  const [lang, setLang] = useState<"en" | "hi">(value.language || "en");
  const isDoctorSignup = mode === "doctor_signup";

  function setLanguage(nextLang: "en" | "hi") {
    setLang(nextLang);
    onChange({ ...value, language: nextLang });
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-[#F5F7FA] p-3.5 text-xs space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-[#28328C] flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4 text-[#14BEF0]" />
          {isDoctorSignup
            ? lang === "hi"
              ? "प्रदाता डेटा और लिस्टिंग सहमति"
              : "Provider Data & Listing Consent"
            : lang === "hi"
              ? "डेटा और गोपनीयता सहमति"
              : "Data & Privacy Consent"}
        </span>
        <div className="flex rounded-md border border-slate-300 bg-white overflow-hidden text-[11px]">
          <button
            type="button"
            onClick={() => setLanguage("en")}
            className={`px-2 py-0.5 font-medium cursor-pointer ${
              lang === "en" ? "bg-[#28328C] text-white" : "text-slate-600"
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLanguage("hi")}
            className={`px-2 py-0.5 font-medium cursor-pointer ${
              lang === "hi" ? "bg-[#28328C] text-white" : "text-slate-600"
            }`}
          >
            हिंदी
          </button>
        </div>
      </div>

      {isDoctorSignup ? (
        lang === "en" ? (
          <p className="text-[11px] leading-relaxed text-slate-600">
            <strong>What we collect:</strong> Your name, clinic/hospital details, phone number, email, address, medical registration number, and schedule timings.{" "}
            <strong>Who sees it:</strong> Patients searching BiharMed (public profile) and BiharMed admins for verification and moderation.{" "}
            <strong>Retention:</strong> Kept while your listing is active or until you request deletion in{" "}
            <Link href="/privacy-data" className="text-[#14BEF0] underline">
              Privacy &amp; Data
            </Link>
            .
          </p>
        ) : (
          <p className="text-[11px] leading-relaxed text-slate-600">
            <strong>हम क्या जानकारी लेते हैं:</strong> आपका नाम, क्लिनिक/अस्पताल विवरण, फोन नंबर, ईमेल, पता, मेडिकल रजिस्ट्रेशन नंबर और समय।{" "}
            <strong>इसे कौन देखता है:</strong> BiharMed पर खोजने वाले मरीज (सार्वजनिक प्रोफ़ाइल) और सत्यापन के लिए BiharMed एडमिन।{" "}
            <strong>सुरक्षा अवधि:</strong> जब तक आपकी लिस्टिंग सक्रिय है या आप{" "}
            <Link href="/privacy-data" className="text-[#14BEF0] underline">
              Privacy &amp; Data
            </Link>{" "}
            से हटाने का अनुरोध नहीं करते।
          </p>
        )
      ) : lang === "en" ? (
        <p className="text-[11px] leading-relaxed text-slate-600">
          <strong>What we collect:</strong> Your name, mobile number, optional email, and optional short reason.{" "}
          <strong>Who sees it:</strong> Your selected doctor/clinic and BiharMed admins.{" "}
          <strong>Retention:</strong> Kept while active or until you request deletion in{" "}
          <Link href="/privacy-data" className="text-[#14BEF0] underline">
            Privacy &amp; Data
          </Link>
          .
        </p>
      ) : (
        <p className="text-[11px] leading-relaxed text-slate-600">
          <strong>हम क्या जानकारी लेते हैं:</strong> आपका नाम, मोबाइल नंबर, वैकल्पिक ईमेल और वैकल्पिक संक्षिप्त कारण।{" "}
          <strong>इसे कौन देखता है:</strong> आपके द्वारा चुने गए डॉक्टर/क्लिनिक और BiharMed एडमिन।{" "}
          <strong>सुरक्षा अवधि:</strong> जब तक आपका खाता सक्रिय है या आप{" "}
          <Link href="/privacy-data" className="text-[#14BEF0] underline">
            Privacy &amp; Data
          </Link>{" "}
          से डेटा हटाने का अनुरोध नहीं करते।
        </p>
      )}

      {/* 1. Booking / Account Processing (Required) */}
      <label className="flex items-start gap-2 cursor-pointer text-slate-800">
        <input
          type="checkbox"
          checked={value.bookingConsent}
          onChange={(e) => onChange({ ...value, bookingConsent: e.target.checked })}
          className="mt-0.5 h-3.5 w-3.5 accent-[#14BEF0]"
        />
        <span>
          {isDoctorSignup ? (
            lang === "hi" ? (
              <>
                <strong>(आवश्यक)</strong> मैं पुष्टि करता/करती हूँ कि मैं एक अधिकृत डॉक्टर/प्रदाता हूँ, मेरी जानकारी तथ्यात्मक है (
                <Link href="/content-policy" className="text-[#14BEF0] underline">
                  Content Policy
                </Link>
                ), और मैं{" "}
                <Link href="/privacy" className="text-[#14BEF0] underline">
                  Privacy Policy
                </Link>{" "}
                व{" "}
                <Link href="/terms" className="text-[#14BEF0] underline">
                  Terms
                </Link>{" "}
                स्वीकार करता/करती हूँ।
              </>
            ) : (
              <>
                <strong>(Required)</strong> I confirm I am an authorized healthcare provider/representative, my listing information is factual (
                <Link href="/content-policy" className="text-[#14BEF0] underline">
                  Content Policy
                </Link>
                ), and I accept the{" "}
                <Link href="/privacy" className="text-[#14BEF0] underline">
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link href="/terms" className="text-[#14BEF0] underline">
                  Terms
                </Link>
                .
              </>
            )
          ) : lang === "hi" ? (
            <>
              <strong>(आवश्यक)</strong> मैं{" "}
              {mode === "signup" ? "खाता बनाने और सेवा उपयोग" : "अपॉइंटमेंट बुकिंग और क्लिनिक संपर्क"}{" "}
              के लिए अपना नाम और मोबाइल साझा करने की सहमति देता/देती हूँ। (
              <Link href="/privacy" className="text-[#14BEF0] underline">
                Privacy Policy
              </Link>
              ,{" "}
              <Link href="/terms" className="text-[#14BEF0] underline">
                Terms
              </Link>
              )
            </>
          ) : (
            <>
              <strong>(Required)</strong> I consent to share my details for{" "}
              {mode === "signup"
                ? "account registration and directory services"
                : "appointment booking and sharing with the selected clinic/doctor"}
              . (
              <Link href="/privacy" className="text-[#14BEF0] underline">
                Privacy Policy
              </Link>
              ,{" "}
              <Link href="/terms" className="text-[#14BEF0] underline">
                Terms
              </Link>
              )
            </>
          )}
        </span>
      </label>

      {/* 2. Reminders (Optional) */}
      <label className="flex items-start gap-2 cursor-pointer text-slate-700">
        <input
          type="checkbox"
          checked={value.remindersConsent}
          onChange={(e) => onChange({ ...value, remindersConsent: e.target.checked })}
          className="mt-0.5 h-3.5 w-3.5 accent-[#14BEF0]"
        />
        <span>
          {isDoctorSignup
            ? lang === "hi"
              ? "(वैकल्पिक) मुझे SMS, WhatsApp या ईमेल द्वारा अपॉइंटमेंट अलर्ट और लिस्टिंग अपडेट भेजें।"
              : "(Optional) Send me appointment alerts, listing status updates, and notifications via SMS, WhatsApp, or email."
            : lang === "hi"
              ? "(वैकल्पिक) मुझे SMS, WhatsApp या ईमेल द्वारा अपॉइंटमेंट रिमाइंडर और अपडेट भेजें।"
              : "(Optional) Send me appointment reminders and status updates via SMS, WhatsApp, or email."}
        </span>
      </label>

      {/* 3. Marketing (Optional, unbundled) */}
      <label className="flex items-start gap-2 cursor-pointer text-slate-700">
        <input
          type="checkbox"
          checked={value.marketingConsent}
          onChange={(e) => onChange({ ...value, marketingConsent: e.target.checked })}
          className="mt-0.5 h-3.5 w-3.5 accent-[#14BEF0]"
        />
        <span>
          {isDoctorSignup
            ? lang === "hi"
              ? "(वैकल्पिक) मुझे BiharMed प्रदाता अपडेट और प्रचार ऑफ़र भेजें। (इसके बिना भी पंजीकरण हो सकता है)"
              : "(Optional) Send me BiharMed provider updates and promotional offers. (Registration works without this)"
            : lang === "hi"
              ? "(वैकल्पिक) मुझे स्वास्थ्य सुझाव और प्रचार ऑफ़र भेजें। (इसके बिना भी बुकिंग की जा सकती है)"
              : "(Optional) Send me optional health updates and promotional offers. (Booking works without this)"}
        </span>
      </label>

      {/* 4. Child (<18) Guardian Consent (Patient / Booking only) */}
      {!isDoctorSignup && (
        <div className="border-t border-slate-200 pt-2 space-y-2">
          <label className="flex items-start gap-2 cursor-pointer text-slate-700">
            <input
              type="checkbox"
              checked={value.isMinor}
              onChange={(e) =>
                onChange({
                  ...value,
                  isMinor: e.target.checked,
                  guardianName: e.target.checked ? value.guardianName : "",
                })
              }
              className="mt-0.5 h-3.5 w-3.5 accent-[#28328C]"
            />
            <span>
              {lang === "hi"
                ? "यह बुकिंग/प्रोफ़ाइल 18 वर्ष से कम उम्र के बच्चे के लिए है (अभिभावक की सहमति आवश्यक)।"
                : "This booking/profile is for a child under 18 (parent/guardian consent required)."}
            </span>
          </label>

          {value.isMinor && (
            <input
              type="text"
              required
              value={value.guardianName}
              onChange={(e) => onChange({ ...value, guardianName: e.target.value })}
              placeholder={
                lang === "hi"
                  ? "माता-पिता / अभिभावक का पूरा नाम लिखें *"
                  : "Parent / Legal Guardian Full Name *"
              }
              className="h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
            />
          )}
        </div>
      )}
    </div>
  );
}
