import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { PwaRegister } from "@/components/pwa-register";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

function getSafeBaseUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_APP_URL || "").trim();
  if (!raw) return "http://localhost:3000";
  const withProto = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    return new URL(withProto).origin;
  } catch {
    return "http://localhost:3000";
  }
}

const baseUrl = getSafeBaseUrl();

export const viewport: Viewport = {
  themeColor: "#28328C",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "BiharMed | Find Doctors, Clinics & Hospitals in Bihar",
    template: "%s | BiharMed",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "BiharMed",
  },
  description:
    "Search, compare, and book appointments with verified doctors, clinics, hospitals, diagnostic centres, and pharmacies across all 38 districts of Bihar.",
  metadataBase: new URL(baseUrl),
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/biharmed-icon.png",
    apple: "/biharmed-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "BiharMed",
    title: "BiharMed | Find Doctors, Clinics & Hospitals in Bihar",
    description:
      "Discover verified doctors, clinics, hospitals, diagnostic centres, and pharmacies across Bihar. Book 5-minute slots or enquire directly.",
    url: baseUrl,
    images: [
      {
        url: "/biharmed-logo.png",
        width: 1024,
        height: 682,
        alt: "BiharMed — Better Healthcare. A Healthier Bihar.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BiharMed | Find Doctors, Clinics & Hospitals in Bihar",
    description:
      "Search verified doctors, clinics, hospitals, and labs across all 38 districts of Bihar.",
    images: ["/biharmed-logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const globalJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "BiharMed",
        url: baseUrl,
        logo: `${baseUrl}/biharmed-logo.png`,
        areaServed: {
          "@type": "State",
          name: "Bihar",
          containedInPlace: {
            "@type": "Country",
            name: "India",
          },
        },
      },
      {
        "@type": "WebSite",
        name: "BiharMed",
        url: baseUrl,
        potentialAction: {
          "@type": "SearchAction",
          target: `${baseUrl}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen flex flex-col bg-[#F5F7FA] text-[#333333] antialiased`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#28328C] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(globalJsonLd) }}
        />
        <Providers>
          <PwaRegister />
          <Navbar />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
