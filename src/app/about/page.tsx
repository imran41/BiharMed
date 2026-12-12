import Link from "next/link";
import type { Metadata } from "next";
import {
  ShieldCheck,
  MapPin,
  Clock,
  PhoneCall,
  Stethoscope,
  Building2,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About Us | BiharMed Healthcare Discovery Directory",
  description:
    "Learn about BiharMed — Bihar's local healthcare directory connecting patients across all 38 districts with verified doctors, clinics, hospitals, labs, and pharmacies.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Us | BiharMed Healthcare Directory",
    description:
      "Connecting patients across all 38 districts of Bihar with verified doctors, clinics, hospitals, diagnostic centres, and pharmacies.",
    url: "/about",
    type: "website",
  },
};

export default function AboutPage() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        name: "About BiharMed",
        url: `${baseUrl}/about`,
        description:
          "BiharMed is a healthcare-focused local business discovery directory serving all 38 districts of Bihar.",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
          { "@type": "ListItem", position: 2, name: "About Us", item: `${baseUrl}/about` },
        ],
      },
    ],
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
      />

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-slate-500">
        <Link href="/" className="hover:text-[#14BEF0]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-slate-800">About Us</span>
      </nav>

      {/* Hero */}
      <section className="rounded-2xl bg-gradient-to-br from-[#28328C] to-[#1E266E] p-8 text-white shadow-lg sm:p-10">
        <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-[#14BEF0]">
          Better Healthcare. A Healthier Bihar.
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          About BiharMed
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-blue-100 sm:text-base">
          BiharMed is a local healthcare business discovery platform built specifically for Bihar.
          We help patients and families across all 38 districts find, compare, call, WhatsApp, and
          book 5-minute consultation slots with trusted doctors, clinics, hospitals, diagnostic
          centres, pathology labs, and pharmacies near them.
        </p>
      </section>

      {/* Mission & Pillars */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Card className="border-slate-200 bg-white">
          <CardContent className="pt-6 space-y-2">
            <MapPin className="h-7 w-7 text-[#14BEF0]" />
            <h2 className="text-base font-bold text-[#28328C]">All 38 Bihar Districts</h2>
            <p className="text-sm text-slate-600">
              Search by district, locality, PIN code, or optional GPS &ldquo;Near Me&rdquo; to
              discover verified healthcare providers close to home.
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardContent className="pt-6 space-y-2">
            <PhoneCall className="h-7 w-7 text-[#14BEF0]" />
            <h2 className="text-base font-bold text-[#28328C]">Direct Contact &amp; Booking</h2>
            <p className="text-sm text-slate-600">
              Call clinics directly, message on WhatsApp, check Google Maps directions, or book
              5-minute appointment slots with instant booking confirmation.
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardContent className="pt-6 space-y-2">
            <ShieldCheck className="h-7 w-7 text-emerald-600" />
            <h2 className="text-base font-bold text-[#28328C]">Honest &amp; Verified</h2>
            <p className="text-sm text-slate-600">
              Medical rankings are never sold. Sponsored placements are always clearly labeled, and
              verification badges are granted only after credential review.
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Who We Serve */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#28328C]">
            <Stethoscope className="h-5 w-5 text-[#14BEF0]" />
            <h2 className="text-lg font-bold">For Patients &amp; Families</h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-600">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              Compare doctors, consultation fees, opening hours, and patient reviews in one place.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              Book 5-minute clinic slots and track them under My Appointments.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              100% free for patients to search, call, WhatsApp, and send enquiries.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#28328C]">
            <Building2 className="h-5 w-5 text-[#14BEF0]" />
            <h2 className="text-lg font-bold">For Doctors &amp; Healthcare Businesses</h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-600">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#14BEF0]" />
              List your clinic, hospital, diagnostic centre, pathology lab, or pharmacy for free.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#14BEF0]" />
              Receive patient enquiries, WhatsApp leads, and 5-minute slot requests directly.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#14BEF0]" />
              Manage schedules, doctors, services, and reviews from your Doctor Dashboard.
            </li>
          </ul>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-[#28328C]">
            Explore Healthcare Across Bihar
          </h2>
          <p className="mt-1 text-sm text-slate-600 flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-[#14BEF0]" />
            Search verified specialists, hospitals, and diagnostic centres right now.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/search">
            <Button variant="teal">
              Explore Directory <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/register?role=BUSINESS_OWNER">
            <Button variant="outline">List Your Practice</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
