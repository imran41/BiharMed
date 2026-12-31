import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { DAY_NAMES, formatINR, getBaseUrl, getGoogleMapsEmbedUrl, getGoogleMapsUrl, isBusinessOpenNow } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  BadgeCheck,
  MapPin,
  Clock,
  Globe,
  Star,
  Stethoscope,
  Navigation,
  ChevronRight,
  HelpCircle,
} from "lucide-react";
import {
  ProfileActionButtons,
  ProfileEnquiryForm,
  ReviewsSection,
  DoctorBookButton,
} from "@/components/directory/business-profile-client";
import { ReportListingModal } from "@/components/directory/report-listing-modal";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const business = await prisma.business.findUnique({
    where: { slug },
    include: { category: true, location: true },
  });

  if (!business || business.deletedAt) {
    return {
      title: "Business Not Found",
      robots: { index: false, follow: false },
    };
  }

  const rawTitle = `${business.name} - ${business.category.name} in ${business.location.city}`;
  const title = rawTitle.length > 52 ? `${business.name} (${business.location.city})`.slice(0, 54) : rawTitle;
  const description = `${business.name} in ${business.location.locality}, ${business.location.city}. ${business.description}`.slice(0, 155);

  return {
    title,
    description,
    alternates: {
      canonical: `/business/${business.slug}`,
    },
    robots: {
      index: business.status === "APPROVED",
      follow: true,
    },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/business/${business.slug}`,
      images: [business.logoUrl || "/biharmed-logo.png"],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [business.logoUrl || "/biharmed-logo.png"],
    },
  };
}

export default async function BusinessProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();

  const business = await prisma.business.findUnique({
    where: { slug },
    include: {
      category: true,
      location: true,
      hours: { orderBy: { dayOfWeek: "asc" } },
      services: true,
      doctors: true,
      images: { orderBy: { sortOrder: "asc" } },
      branches: { include: { location: true } },
      reviews: {
        where: { status: "PUBLISHED" },
        include: {
          user: { select: { name: true } },
          response: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!business || business.deletedAt || (business.status !== "APPROVED" && session?.user?.role !== "ADMIN")) {
    notFound();
  }

  // Fire-and-forget visit increment so SSR/TTFB is never blocked by a write query
  void prisma.business
    .update({
      where: { id: business.id },
      data: { profileVisits: { increment: 1 } },
    })
    .catch(() => {});

  const openStatus = isBusinessOpenNow(business.hours);
  const faqs = Array.isArray(business.faqs)
    ? (business.faqs as { q: string; a: string }[])
    : [];

  const baseUrl = getBaseUrl();
  const schemaType =
    business.businessType === "DOCTOR"
      ? "Physician"
      : business.businessType === "HOSPITAL"
        ? "Hospital"
        : business.businessType === "PHARMACY"
          ? "Pharmacy"
          : business.businessType === "DIAGNOSTIC_CENTRE" ||
              business.businessType === "PATHOLOGY_LAB"
            ? "DiagnosticLab"
            : "MedicalClinic";

  const schemaDays = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": schemaType,
        "@id": `${baseUrl}/business/${business.slug}`,
        name: business.name,
        url: `${baseUrl}/business/${business.slug}`,
        image: business.logoUrl || `${baseUrl}/biharmed-logo.png`,
        description: business.description,
        telephone: business.phone,
        address: {
          "@type": "PostalAddress",
          streetAddress: business.addressLine1,
          addressLocality: `${business.location.locality}, ${business.location.city}`,
          addressRegion: business.location.state,
          postalCode: business.location.pinCode,
          addressCountry: "IN",
        },
        ...(business.latitude !== null && business.longitude !== null
          ? {
              geo: {
                "@type": "GeoCoordinates",
                latitude: business.latitude,
                longitude: business.longitude,
              },
            }
          : {}),
        openingHoursSpecification: business.hours
          .filter((h) => !h.isClosed)
          .map((h) => ({
            "@type": "OpeningHoursSpecification",
            dayOfWeek: schemaDays[h.dayOfWeek],
            opens: h.openTime,
            closes: h.closeTime,
          })),
        ...(business.totalReviews > 0
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: business.averageRating,
                reviewCount: business.totalReviews,
                bestRating: 5,
                worstRating: 1,
              },
              review: business.reviews.slice(0, 5).map((r) => ({
                "@type": "Review",
                author: { "@type": "Person", name: r.user.name || "Verified Patient" },
                datePublished: r.createdAt.toISOString(),
                reviewBody: r.comment,
                reviewRating: {
                  "@type": "Rating",
                  ratingValue: r.rating,
                  bestRating: 5,
                  worstRating: 1,
                },
              })),
            }
          : {}),
      },
      ...(faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ]
        : []),
    ],
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: business.category.name,
        item: `${baseUrl}/search?category=${business.category.slug}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: business.location.city,
        item: `${baseUrl}/search?city=${encodeURIComponent(business.location.city)}`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: business.name,
        item: `${baseUrl}/business/${business.slug}`,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Breadcrumbs */}
      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
        <Link href="/" className="hover:text-blue-700">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/search?category=${business.category.slug}`} className="hover:text-blue-700">
          {business.category.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/search?city=${encodeURIComponent(business.location.city)}`} className="hover:text-blue-700">
          {business.location.city}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-slate-800">{business.name}</span>
      </nav>

      {/* Header Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-blue-50 to-teal-50">
              {business.logoUrl ? (
                <img
                  src={business.logoUrl}
                  alt={`${business.name} - ${business.category.name}`}
                  width={96}
                  height={96}
                  fetchPriority="high"
                  className="h-full w-full object-cover"
                />
              ) : (
                <Stethoscope className="h-10 w-10 text-teal-700" />
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="teal">{business.category.name}</Badge>
                {business.isVerified && (
                  <Badge variant="success">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Verified Credentials
                  </Badge>
                )}
                {business.isSponsored && <Badge variant="warning">Sponsored</Badge>}
                {business.isFeatured && <Badge variant="default">Featured</Badge>}
                <ReportListingModal businessId={business.id} businessName={business.name} />
              </div>

              <h1 className="mt-2 text-2xl font-extrabold text-[#28328C] sm:text-3xl">
                {business.name}
              </h1>

              <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600">
                <MapPin className="h-4 w-4 text-teal-600 shrink-0" />
                <a
                  href={getGoogleMapsUrl({
                    latitude: business.latitude,
                    longitude: business.longitude,
                    query: `${business.name} ${business.addressLine1} ${business.location.locality} ${business.location.city}`,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-700 hover:underline"
                >
                  {business.addressLine1}
                  {business.landmark ? ` (${business.landmark})` : ""}, {business.location.locality},{" "}
                  {business.location.city}, {business.location.state} - {business.location.pinCode}
                </a>
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 font-bold text-white">
                  {business.averageRating > 0 ? business.averageRating.toFixed(1) : "New"}
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <span className="font-normal">({business.totalReviews} reviews)</span>
                </span>
                <span className={`inline-flex items-center gap-1 font-semibold ${openStatus.isOpen ? "text-emerald-700" : "text-slate-600"}`}>
                  <Clock className="h-3.5 w-3.5" />
                  {openStatus.label}
                </span>
                {business.consultationFeeMin !== null && (
                  <span className="font-semibold text-slate-800">
                    Consultation: {formatINR(business.consultationFeeMin)}
                    {business.consultationFeeMax && business.consultationFeeMax !== business.consultationFeeMin
                      ? ` - ${formatINR(business.consultationFeeMax)}`
                      : ""}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 md:items-end">
            <ProfileActionButtons
              businessId={business.id}
              businessName={business.name}
              phone={business.phone}
              whatsappNumber={business.whatsappNumber}
            />
            {business.website && (
              <a
                href={business.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:underline"
              >
                <Globe className="h-3.5 w-3.5" />
                Visit Official Website
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          {/* About */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">About {business.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{business.description}</p>
          </section>

          {/* Image Gallery */}
          {business.images.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-bold text-slate-900">Photos</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {business.images.map((img) => (
                  <div key={img.id} className="overflow-hidden rounded-xl border border-slate-200 aspect-video bg-slate-100">
                    <img
                      src={img.url}
                      alt={img.caption || `${business.name} photo`}
                      width={400}
                      height={160}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Doctors */}
          {business.doctors.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-bold text-slate-900">Doctors &amp; Specialists</h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {business.doctors.map((doc) => (
                  <div key={doc.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-3">
                        {doc.photoUrl && (
                          <img
                            src={doc.photoUrl}
                            alt={doc.name}
                            width={48}
                            height={48}
                            className="h-12 w-12 rounded-full border border-slate-200 object-cover shrink-0"
                          />
                        )}
                        <div>
                          <h3 className="font-bold text-slate-900">{doc.name}</h3>
                          <p className="text-xs font-medium text-teal-700">{doc.specialization}</p>
                          <p className="mt-1 text-xs text-slate-600">{doc.qualification}</p>
                        </div>
                      </div>
                      {doc.isVerified && <Badge variant="success">Verified</Badge>}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-600">
                      <span>{doc.experienceYears} yrs exp.</span>
                      {doc.registrationNumber && <span>Reg: {doc.registrationNumber}</span>}
                      {doc.consultationFee !== null && (
                        <span className="font-semibold text-slate-800">
                          Fee: {formatINR(doc.consultationFee)}
                        </span>
                      )}
                    </div>
                    <DoctorBookButton
                      businessId={business.id}
                      businessName={business.name}
                      doctorName={doc.name}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Services Offered */}
          {business.services.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-bold text-slate-900">Services &amp; Charges</h2>
              <div className="mt-4 divide-y divide-slate-100">
                {business.services.map((srv) => (
                  <div key={srv.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{srv.name}</p>
                      {srv.description && <p className="text-xs text-slate-500">{srv.description}</p>}
                    </div>
                    <div className="text-right text-sm font-semibold text-blue-800">
                      {srv.priceMin !== null ? formatINR(srv.priceMin) : "On enquiry"}
                      {srv.priceMax && srv.priceMax !== srv.priceMin ? ` - ${formatINR(srv.priceMax)}` : ""}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Opening Hours & Map */}
          <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-bold text-slate-900">Opening Hours</h2>
              <div className="mt-4 space-y-2 text-xs">
                {business.hours.map((h) => (
                  <div key={h.id} className="flex items-center justify-between py-1 border-b border-slate-100 last:border-0">
                    <span className="font-medium text-slate-700">{DAY_NAMES[h.dayOfWeek]}</span>
                    <span className={h.isClosed ? "text-red-600 font-medium" : "text-slate-600"}>
                      {h.isClosed ? "Closed" : `${h.openTime} - ${h.closeTime}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Google Maps Location</h2>
                <a
                  href={getGoogleMapsUrl({
                    latitude: business.latitude,
                    longitude: business.longitude,
                    query: `${business.name} ${business.addressLine1} ${business.location.locality} ${business.location.city}`,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Open in Google Maps
                </a>
              </div>
              <iframe
                title="Google Maps Location"
                loading="lazy"
                className="mt-3 h-52 w-full rounded-xl border border-slate-200"
                src={getGoogleMapsEmbedUrl({
                  latitude: business.latitude,
                  longitude: business.longitude,
                  query: `${business.name}, ${business.addressLine1}, ${business.location.locality}, ${business.location.city}`,
                })}
              />
            </div>
          </section>

          {/* FAQs */}
          {faqs.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <HelpCircle className="h-5 w-5 text-teal-600" />
                Frequently Asked Questions
              </h2>
              <div className="mt-4 space-y-4">
                {faqs.map((faq, idx) => (
                  <div key={idx} className="rounded-xl bg-slate-50 p-4">
                    <p className="text-sm font-semibold text-slate-900">{faq.q}</p>
                    <p className="mt-1 text-xs text-slate-600">{faq.a}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Reviews */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-bold text-slate-900">
              Ratings &amp; Reviews ({business.totalReviews})
            </h2>
            <ReviewsSection
              businessId={business.id}
              isLoggedIn={Boolean(session?.user)}
              initialReviews={business.reviews.map((r) => ({
                id: r.id,
                rating: r.rating,
                title: r.title,
                comment: r.comment,
                isVerifiedInteraction: r.isVerifiedInteraction,
                createdAt: r.createdAt.toISOString(),
                user: r.user,
                response: r.response
                  ? {
                      responseText: r.response.responseText,
                      createdAt: r.response.createdAt.toISOString(),
                    }
                  : null,
              }))}
            />
          </section>
        </div>

        {/* Sticky Sidebar Enquiry Form */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 space-y-4">
            <ProfileEnquiryForm businessId={business.id} businessName={business.name} />
            {business.branches.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-sm font-bold text-slate-900">Other Branches</h3>
                <div className="mt-3 space-y-3">
                  {business.branches.map((br) => (
                    <div key={br.id} className="text-xs text-slate-600 border-b border-slate-100 pb-2 last:border-0">
                      <p className="font-semibold text-slate-800">{br.branchName}</p>
                      <p>{br.address}, {br.location.locality}, {br.location.city}</p>
                      <p className="text-blue-700 font-medium">{br.phone}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
