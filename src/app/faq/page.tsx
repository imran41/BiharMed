import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getBaseUrl } from "@/lib/utils";
import { FaqClient, type FaqEntry } from "@/components/faq-client";

const baseUrl = getBaseUrl();

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQ) | English & Hindi",
  description:
    "Answers to common questions about finding verified doctors, clinics, hospitals, booking free appointment slots, and privacy on BiharMed in English and Hindi.",
  alternates: { canonical: "/faq" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${baseUrl}/faq`,
    title: "BiharMed FAQ — Doctors, Clinics & Appointment Booking (English & Hindi)",
    description:
      "Find answers in English and Hindi on booking doctors, clinics, diagnostic labs, Homeopathy & BUMS/Unani care across all 38 districts of Bihar.",
  },
  twitter: {
    card: "summary_large_image",
    title: "BiharMed FAQ (English & Hindi)",
    description:
      "Common questions about BiharMed doctor search, free appointment slots, and doctor listing registration.",
  },
};

const FAQ_ITEMS: FaqEntry[] = [
  {
    id: "what-is-biharmed",
    category: "patients",
    questionEn: "What is BiharMed and which cities in Bihar does it cover?",
    answerEn:
      "BiharMed is a local healthcare discovery and appointment-slot booking directory covering all 38 districts of Bihar — including Patna, Darbhanga, Muzaffarpur, Gaya, Bhagalpur, Purnia, and nearby towns. You can search for doctors, clinics, hospitals, diagnostic centres, pathology labs, pharmacies, Homeopathy (BHMS), and Unani (BUMS) practitioners.",
    questionHi: "BiharMed क्या है और यह बिहार के किन जिलों में उपलब्ध है?",
    answerHi:
      "BiharMed बिहार के सभी 38 जिलों — जैसे पटना, दरभंगा, मुजफ्फरपुर, गया, भागलपुर, पूर्णिया और आसपास के शहरों — के लिए एक स्थानीय हेल्थकेयर डायरेक्टरी और अपॉइंटमेंट बुकिंग प्लेटफॉर्म है। यहाँ आप डॉक्टर, क्लिनिक, अस्पताल, डायग्नोस्टिक सेंटर, पैथोलॉजी लैब, फार्मेसी, होम्योपैथी (BHMS) और यूनानी (BUMS) डॉक्टर खोज सकते हैं।",
  },
  {
    id: "is-booking-free",
    category: "patients",
    questionEn: "Is booking an appointment slot on BiharMed free for patients?",
    answerEn:
      "Yes. Searching for doctors and booking an appointment slot on BiharMed is completely free for patients. Any consultation fee is paid directly at the clinic or hospital as per their standard fee.",
    questionHi: "क्या BiharMed पर अपॉइंटमेंट स्लॉट बुक करना मरीजों के लिए मुफ्त है?",
    answerHi:
      "हाँ, BiharMed पर डॉक्टर खोजना और अपॉइंटमेंट स्लॉट बुक करना मरीजों के लिए पूरी तरह मुफ्त है। डॉक्टर की परामर्श फीस (Consultation Fee) सीधे क्लिनिक या अस्पताल में देनी होती है।",
  },
  {
    id: "how-to-book",
    category: "patients",
    questionEn: "How do I book, cancel, or reschedule an appointment?",
    answerEn:
      "Open any verified doctor or clinic profile, pick an available date and time slot, enter your name, mobile number, and email (required for booking confirmation), and submit. After booking, you can view, cancel, or reschedule your slot anytime from the My Appointments page (/my-appointments).",
    questionHi: "मैं अपॉइंटमेंट कैसे बुक, रद्द (Cancel) या रीशेड्यूल कर सकता हूँ?",
    answerHi:
      "किसी भी डॉक्टर या क्लिनिक की प्रोफ़ाइल खोलें, उपलब्ध तारीख और टाइम स्लॉट चुनें, अपना नाम, मोबाइल नंबर और ईमेल (कन्फर्मेशन के लिए आवश्यक) भरकर सबमिट करें। बुकिंग के बाद आप 'My Appointments' (/my-appointments) पेज से कभी भी अपॉइंटमेंट देख, रद्द या रीशेड्यूल कर सकते हैं।",
  },
  {
    id: "near-me-search",
    category: "patients",
    questionEn: "How does 'Near Me' GPS search work?",
    answerEn:
      "When you enable location permission on BiharMed, we use your browser's GPS coordinates to sort nearby doctors, clinics, diagnostic labs, and pharmacies from nearest to farthest with approximate distance in kilometers.",
    questionHi: "'Near Me' (मेरे पास) GPS खोज कैसे काम करती है?",
    answerHi:
      "जब आप लोकेशन की अनुमति देते हैं, तो BiharMed आपके ब्राउज़र की GPS लोकेशन का उपयोग करके नजदीकी डॉक्टर, क्लिनिक, लैब और फार्मेसी को सबसे कम दूरी से बढ़ती दूरी (किलोमीटर में) के क्रम में दिखाता है।",
  },
  {
    id: "emergency-disclaimer",
    category: "patients",
    questionEn: "Can I use BiharMed for medical emergencies?",
    answerEn:
      "No. BiharMed is a directory and appointment scheduling platform, not an emergency medical service. In case of a medical emergency, please visit the nearest hospital emergency ward immediately or call 108 / 112.",
    questionHi: "क्या मैं मेडिकल इमरजेंसी में BiharMed का उपयोग कर सकता हूँ?",
    answerHi:
      "नहीं। BiharMed केवल डॉक्टर खोजने और अपॉइंटमेंट बुक करने का प्लेटफॉर्म है, यह आपातकालीन चिकित्सा सेवा नहीं है। किसी भी इमरजेंसी में तुरंत नजदीकी अस्पताल के इमरजेंसी वार्ड में जाएँ या 108 / 112 पर कॉल करें।",
  },
  {
    id: "doctor-register-free",
    category: "doctors",
    questionEn: "How can a Doctor, Clinic, or Hospital list on BiharMed?",
    answerEn:
      "Click Register (/register), choose Doctor, verify your email with the 6-digit OTP, and submit your clinic or doctor profile from the Dashboard (/dashboard). Free listings include your business name, address, phone number, services, consultation timings, and appointment slot management.",
    questionHi: "डॉक्टर, क्लिनिक या अस्पताल BiharMed पर अपनी लिस्टिंग कैसे जोड़ सकते हैं?",
    answerHi:
      "Register (/register) पेज पर 'Doctor' चुनें, ईमेल पर आए 6-अंकों के OTP से सत्यापन करें, और Dashboard (/dashboard) से अपने क्लिनिक या डॉक्टर प्रोफ़ाइल की जानकारी सबमिट करें। मुफ्त लिस्टिंग में नाम, पता, फोन, सेवाएँ, समय और अपॉइंटमेंट स्लॉट प्रबंधन शामिल है।",
  },
  {
    id: "slot-duration-timings",
    category: "doctors",
    questionEn: "Can doctors customize appointment days, holidays, and slot duration?",
    answerEn:
      "Yes. From the Doctor Dashboard (/dashboard), doctors and authorized admins can set weekly open/closed days, morning/evening timings, blocked holiday dates, and customize appointment slot duration (default 15 minutes). Double-booking of the same slot is automatically prevented.",
    questionHi: "क्या डॉक्टर अपॉइंटमेंट के दिन, छुट्टियाँ और स्लॉट का समय बदल सकते हैं?",
    answerHi:
      "हाँ। Doctor Dashboard (/dashboard) से डॉक्टर और एडमिन साप्ताहिक खुलने/बंद होने के दिन, समय, छुट्टी की तारीखें और स्लॉट की अवधि (डिफ़ॉल्ट 15 मिनट) अपनी सुविधा अनुसार सेट कर सकते हैं। एक ही स्लॉट की डबल बुकिंग अपने आप रोकी जाती है।",
  },
  {
    id: "content-policy-rules",
    category: "doctors",
    questionEn: "What content is NOT allowed on BiharMed doctor and clinic listings?",
    answerEn:
      "Under BiharMed's Listing Content Policy (/content-policy), listings must only show factual information (qualifications, registration number, experience, services, timings, fees). Guaranteed cure claims, '100% success', miracle/secret remedies, misleading before/after claims, superiority comparisons, and banned or prescription-only drug ads are strictly prohibited and automatically flagged for review.",
    questionHi: "BiharMed लिस्टिंग में किस प्रकार के दावे या विज्ञापन प्रतिबंधित हैं?",
    answerHi:
      "BiharMed की कंटेंट पॉलिसी (/content-policy) के अनुसार प्रोफ़ाइल में केवल तथ्यात्मक जानकारी (योग्यता, रजिस्ट्रेशन नंबर, अनुभव, सेवाएँ, समय, फीस) होनी चाहिए। 'गारंटीड इलाज', '100% सफलता', चमत्कारी/गुप्त इलाज, भ्रामक दावे या अन्य डॉक्टरों से श्रेष्ठता की तुलना करना सख्त मना है और ऐसे शब्द अपने आप मॉडरेशन के लिए फ्लैग हो जाते हैं।",
  },
  {
    id: "privacy-data-rights",
    category: "privacy",
    questionEn: "How does BiharMed protect patient data and how can I delete my data?",
    answerEn:
      "We collect only minimal details needed for booking (name, mobile, email, and optional short reason — never enter detailed medical history or Aadhaar). You can view your stored data, withdraw consent for reminders or marketing, download a JSON copy, or request account & data deletion anytime on the Privacy & Data page (/privacy-data).",
    questionHi: "BiharMed मेरे डेटा की सुरक्षा कैसे करता है और मैं अपना डेटा कैसे हटा सकता हूँ?",
    answerHi:
      "हम केवल बुकिंग के लिए आवश्यक न्यूनतम जानकारी (नाम, मोबाइल, ईमेल और वैकल्पिक संक्षिप्त कारण — कृपया मेडिकल इतिहास या आधार न लिखें) लेते हैं। आप 'Privacy & Data' (/privacy-data) पेज पर जाकर अपना डेटा देख सकते हैं, सहमति वापस ले सकते हैं, JSON कॉपी डाउनलोड कर सकते हैं या अकाउंट डिलीट करने का अनुरोध कर सकते हैं।",
  },
  {
    id: "report-listing",
    category: "privacy",
    questionEn: "How do I report a fake doctor or wrong clinic information?",
    answerEn:
      "Every listing page has a 'Report this listing' button where you can flag fake credentials, misleading cure claims, wrong phone numbers/addresses, or inappropriate content. Our moderation team reviews every report.",
    questionHi: "मैं फर्जी डॉक्टर या गलत क्लिनिक जानकारी की रिपोर्ट कैसे कर सकता हूँ?",
    answerHi:
      "हर डॉक्टर या क्लिनिक पेज पर 'Report this listing' बटन दिया गया है। वहाँ आप गलत जानकारी, भ्रामक दावे या फर्जी प्रोफ़ाइल की रिपोर्ट कर सकते हैं, जिसकी समीक्षा हमारी मॉडरेशन टीम करती है।",
  },
];

export default function FaqPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: FAQ_ITEMS.flatMap((item) => [
          {
            "@type": "Question",
            name: item.questionEn,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answerEn,
            },
          },
          {
            "@type": "Question",
            name: item.questionHi,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answerHi,
            },
          },
        ]),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
          { "@type": "ListItem", position: 2, name: "FAQ", item: `${baseUrl}/faq` },
        ],
      },
    ],
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <nav className="flex items-center gap-1.5 text-xs text-slate-500">
        <Link href="/" className="hover:text-[#28328C]">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-slate-800">FAQ (English &amp; हिंदी)</span>
      </nav>

      <header className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#28328C]">
          Frequently Asked Questions (FAQ) — अक्सर पूछे जाने वाले प्रश्न
        </h1>
        <p className="text-sm text-slate-600">
          Everything you need to know about finding doctors, booking free appointment slots,
          listing your clinic, and privacy on BiharMed.
        </p>
      </header>

      <FaqClient items={FAQ_ITEMS} />
    </div>
  );
}
