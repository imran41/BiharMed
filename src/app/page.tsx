import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getActiveCategories, getPopularCities } from "@/lib/cached-queries";
import { isBusinessOpenNow } from "@/lib/utils";
import { SearchBar } from "@/components/directory/search-bar";
import { ListingCard } from "@/components/directory/listing-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Stethoscope,
  HeartPulse,
  Sparkles,
  Smile,
  Brain,
  Bone,
  Baby,
  HeartHandshake,
  Eye,
  Ear,
  Hospital,
  Building2,
  Scan,
  Microscope,
  Pill,
  Activity,
  PawPrint,
  Leaf,
  Sprout,
  ShieldCheck,
  MapPin,
  Star,
  Clock,
  ArrowRight,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Dizcura | Find Doctors, Clinics & Hospitals in Bihar",
  description:
    "Discover verified doctors, clinics, hospitals, diagnostic centres, labs, and pharmacies across all 38 districts of Bihar. Book appointment slots online.",
  alternates: { canonical: "/" },
};

export const dynamic = "force-dynamic";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Stethoscope,
  HeartPulse,
  Sparkles,
  Smile,
  Brain,
  Bone,
  Baby,
  HeartHandshake,
  Eye,
  Ear,
  Hospital,
  Building2,
  Scan,
  Microscope,
  Pill,
  Activity,
  PawPrint,
  Leaf,
  Sprout,
};

export default async function HomePage() {
  const [categories, featuredBusinesses, topRatedBusinesses, recentBusinesses, popularCities] =
    await Promise.all([
      getActiveCategories(),
      prisma.business.findMany({
        where: { status: "APPROVED", deletedAt: null, OR: [{ isSponsored: true }, { isFeatured: true }] },
        include: { category: true, location: true, hours: true },
        orderBy: [{ isSponsored: "desc" }, { averageRating: "desc" }],
        take: 4,
      }),
      prisma.business.findMany({
        where: { status: "APPROVED", deletedAt: null },
        include: { category: true, location: true, hours: true },
        orderBy: [{ averageRating: "desc" }, { totalReviews: "desc" }],
        take: 4,
      }),
      prisma.business.findMany({
        where: { status: "APPROVED", deletedAt: null },
        include: { category: true, location: true, hours: true },
        orderBy: [{ createdAt: "desc" }],
        take: 3,
      }),
      getPopularCities(),
    ]);

  const enrich = (list: typeof featuredBusinesses) =>
    list.map((b) => ({
      ...b,
      openStatus: isBusinessOpenNow(b.hours),
    }));

  return (
    <div>
      {/* Hero Section with Large Justdial-style Search */}
      <section className="relative overflow-hidden bg-[#28328C] py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="teal" className="mb-4 bg-[#14BEF0]/20 text-[#7DD3FC] backdrop-blur">
              <ShieldCheck className="h-3.5 w-3.5" />
              India&apos;s Local Healthcare Discovery Marketplace
            </Badge>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              Find Trusted Doctors, Hospitals &amp; Diagnostics Near You
            </h1>
            <p className="mt-4 text-base text-blue-100 sm:text-lg">
              Compare verified healthcare providers, check consultation fees &amp; live hours, call directly, or send instant enquiries.
            </p>
          </div>

          <div className="mx-auto mt-8 max-w-4xl">
            <SearchBar />
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-blue-100">
              <span>Popular Searches:</span>
              <Link href="/search?category=general-physicians&city=Patna" className="rounded-full bg-white/10 px-3 py-1 hover:bg-white/20">
                Doctors in Patna
              </Link>
              <Link href="/search?category=general-physicians&city=Darbhanga" className="rounded-full bg-white/10 px-3 py-1 hover:bg-white/20">
                Doctors in Darbhanga
              </Link>
              <Link href="/search?category=hospitals&city=Patna" className="rounded-full bg-white/10 px-3 py-1 hover:bg-white/20">
                Hospitals in Patna
              </Link>
              <Link href="/search?category=hospitals&city=Darbhanga" className="rounded-full bg-white/10 px-3 py-1 hover:bg-white/20">
                Hospitals in Darbhanga
              </Link>
              <Link href="/search?category=diagnostic-centres" className="rounded-full bg-white/10 px-3 py-1 hover:bg-white/20">
                Diagnostic Centres
              </Link>
              <Link href="/search?category=pharmacies" className="rounded-full bg-white/10 px-3 py-1 hover:bg-white/20">
                24x7 Pharmacies
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Healthcare Categories */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[#28328C]">Browse Healthcare Categories</h2>
            <p className="mt-1 text-sm text-slate-600">
              Discover specialists, clinics, hospitals, labs, and pharmacies across your city.
            </p>
          </div>
          <Link href="/search" className="text-sm font-semibold text-[#0369A1] hover:underline flex items-center gap-1">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {categories.map((cat) => {
            const IconComponent = ICON_MAP[cat.icon] || Stethoscope;
            return (
              <Link
                key={cat.id}
                href={`/search?category=${cat.slug}`}
                className="group flex flex-col items-center rounded-xl border border-slate-200 bg-white p-4 text-center shadow-xs transition-all hover:border-[#14BEF0] hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F5F7FA] text-[#28328C] transition-colors group-hover:bg-[#14BEF0] group-hover:text-white">
                  <IconComponent className="h-5 w-5" />
                </div>
                <span className="mt-2.5 text-xs font-semibold text-[#28328C] group-hover:text-[#14BEF0]">
                  {cat.name}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured & Sponsored Healthcare Businesses */}
      <section className="bg-white py-12 border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#28328C]">
                Featured &amp; Sponsored Healthcare Providers
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Verified clinics, hospitals, and diagnostic centres. Sponsored slots are clearly labeled.
              </p>
            </div>
            <Link href="/search" className="text-sm font-semibold text-[#0369A1] hover:underline">
              Browse all doctors &amp; clinics
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {enrich(featuredBusinesses).map((b) => (
              <ListingCard key={b.id} business={b} />
            ))}
          </div>
        </div>
      </section>

      {/* Nearby Healthcare Services by City */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-teal-600" />
          <h2 className="text-2xl font-bold text-slate-900">Explore Healthcare by City</h2>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Select a city to browse local doctors, hospitals, diagnostic labs, and pharmacies.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
          {popularCities.map((c) => (
            <Link
              key={c.city}
              href={`/search?city=${encodeURIComponent(c.city)}`}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs hover:border-blue-600 hover:shadow-md transition-all"
            >
              <p className="font-bold text-slate-900">{c.city}</p>
              <p className="text-xs text-slate-500">{c.state}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Top-Rated & Recently Added */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-amber-500 fill-amber-500" />
              <h2 className="text-xl font-bold text-slate-900">Top-Rated Doctors &amp; Hospitals</h2>
            </div>
            <div className="space-y-4">
              {enrich(topRatedBusinesses).map((b) => (
                <ListingCard key={b.id} business={b} />
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-700" />
              <h2 className="text-xl font-bold text-slate-900">Recently Added</h2>
            </div>
            <div className="space-y-3">
              {recentBusinesses.map((b) => (
                <Link
                  key={b.id}
                  href={`/business/${b.slug}`}
                  className="block rounded-xl border border-slate-200 bg-white p-4 shadow-xs hover:border-teal-500 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="teal">{b.category.name}</Badge>
                    {b.isVerified && (
                      <span className="text-xs font-medium text-emerald-700">Verified</span>
                    )}
                  </div>
                  <h3 className="mt-2 font-bold text-slate-900">{b.name}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {b.location.locality}, {b.location.city}
                  </p>
                </Link>
              ))}
            </div>

            {/* Doctor CTA */}
            <div className="rounded-2xl bg-[#28328C] p-6 text-white shadow-md">
              <h3 className="text-lg font-bold">Are you a Doctor?</h3>
              <p className="mt-2 text-xs text-blue-100">
                Create your doctor profile on Dizcura to receive appointment bookings, direct calls, and WhatsApp enquiries.
              </p>
              <Link href="/register?role=BUSINESS_OWNER" className="mt-4 inline-block">
                <Button variant="default" size="sm" className="font-semibold">
                  Doctor Sign Up
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* About Dizcura Section at Bottom of Homepage */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:p-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0369A1]">
              About Dizcura
            </span>
            <h2 className="mt-1 text-xl font-bold text-[#28328C]">
              Better Healthcare. A Healthier Bihar.
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Dizcura connects patients across all 38 districts of Bihar with verified doctors,
              clinics, hospitals, diagnostic centres, pathology labs, and pharmacies — with direct
              calling, WhatsApp enquiries, Google Maps directions, and online slot booking.
            </p>
          </div>
          <Link href="/about" className="shrink-0">
            <Button variant="outline" className="border-[#14BEF0] text-[#28328C] hover:bg-[#F5F7FA]">
              About Us <ArrowRight className="h-4 w-4 text-[#14BEF0]" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
