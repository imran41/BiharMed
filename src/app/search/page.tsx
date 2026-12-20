import Link from "next/link";
import type { Metadata } from "next";
import { searchBusinesses } from "@/lib/search";
import { getActiveCategories, getDirectoryCities } from "@/lib/cached-queries";
import { SearchBar } from "@/components/directory/search-bar";
import { ListingCard } from "@/components/directory/listing-card";
import { SearchFiltersSidebar } from "@/components/directory/search-filters";
import { AutoLocateNearest } from "@/components/directory/auto-locate-nearest";
import { SearchX } from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const getStr = (k: string) => (typeof sp[k] === "string" ? sp[k] : undefined);
  const q = getStr("q");
  const category = getStr("category");
  const state = getStr("state");
  const city = getStr("city");
  const pinCode = getStr("pinCode");
  const page = Number(getStr("page") || 1);

  const hasComplexFilters = Boolean(
    getStr("businessType") ||
      getStr("state") ||
      getStr("locality") ||
      getStr("pinCode") ||
      getStr("minRating") ||
      getStr("verified") ||
      getStr("openNow") ||
      getStr("maxFee") ||
      getStr("maxDistanceKm") ||
      getStr("lat") ||
      getStr("lng") ||
      getStr("sort") ||
      page > 1
  );

  const parts: string[] = [];
  if (q) parts.push(q);
  else if (category) parts.push(category.replace(/-/g, " "));
  else parts.push("Doctors, Clinics & Hospitals");

  if (city) parts.push(`in ${city}`);
  else if (state) parts.push(`in ${state}`);
  else if (pinCode) parts.push(`near PIN ${pinCode}`);
  else parts.push("across India");

  const title = parts.join(" ");
  const description = `Compare verified ${parts.join(" ")} on BiharMed. Check consultation fees, ratings, timings, and book 5-minute appointments.`;

  const canonicalParams = new URLSearchParams();
  if (category) canonicalParams.set("category", category);
  if (city) canonicalParams.set("city", city);
  if (q) canonicalParams.set("q", q);
  const canonicalQs = canonicalParams.toString();

  return {
    title,
    description: description.slice(0, 160),
    alternates: {
      canonical: canonicalQs ? `/search?${canonicalQs}` : "/search",
    },
    robots: {
      index: !hasComplexFilters,
      follow: true,
    },
    openGraph: {
      title: `${title} | BiharMed`,
      description: description.slice(0, 160),
    },
  };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const getStr = (k: string) => (typeof sp[k] === "string" ? sp[k] : undefined);

  const q = getStr("q");
  const category = getStr("category");
  const businessType = getStr("businessType");
  const state = getStr("state");
  const city = getStr("city");
  const locality = getStr("locality");
  const pinCode = getStr("pinCode");
  const minRating = getStr("minRating") ? Number(getStr("minRating")) : undefined;
  const verified = getStr("verified") === "true";
  const openNow = getStr("openNow") === "true";
  const maxFee = getStr("maxFee") ? Number(getStr("maxFee")) : undefined;
  const lat = getStr("lat") ? Number(getStr("lat")) : undefined;
  const lng = getStr("lng") ? Number(getStr("lng")) : undefined;
  const maxDistanceKm = getStr("maxDistanceKm")
    ? Number(getStr("maxDistanceKm"))
    : undefined;
  const sort = (getStr("sort") as
    | "relevance"
    | "rating"
    | "fee_asc"
    | "distance"
    | "recent") || "relevance";
  const page = getStr("page") ? Number(getStr("page")) : 1;

  const [results, allCategories, cityRows] = await Promise.all([
    searchBusinesses({
      q,
      category,
      businessType,
      state,
      city,
      locality,
      pinCode,
      minRating,
      verified,
      openNow,
      maxFee,
      lat,
      lng,
      maxDistanceKm,
      sort,
      page,
      limit: 10,
    }),
    getActiveCategories(),
    getDirectoryCities(),
  ]);
  const categories = allCategories.map((c) => ({ slug: c.slug, name: c.name }));

  const buildPageLink = (targetPage: number) => {
    const p = new URLSearchParams();
    Object.entries(sp).forEach(([k, v]) => {
      if (typeof v === "string" && k !== "page") p.set(k, v);
    });
    p.set("page", String(targetPage));
    return `/search?${p.toString()}`;
  };

  const buildSortLink = (targetSort: string) => {
    const p = new URLSearchParams();
    Object.entries(sp).forEach(([k, v]) => {
      if (typeof v === "string" && k !== "sort" && k !== "page") p.set(k, v);
    });
    p.set("sort", targetSort);
    return `/search?${p.toString()}`;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <SearchBar
          compact
          initialQuery={q || ""}
          initialLocation={
            pinCode || (locality && city ? `${locality}, ${city}` : city || "")
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <SearchFiltersSidebar
            categories={categories}
            cities={cityRows.map((c) => c.city)}
            hasCoords={lat !== undefined && lng !== undefined}
          />
        </div>

        <div className="lg:col-span-3 space-y-4">
          <AutoLocateNearest
            hasCoords={lat !== undefined && lng !== undefined}
            hasManualLocation={Boolean(state || city || locality || pinCode)}
          />
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <div>
              <h1 className="text-base font-bold text-[#28328C]">
                {q || (category ? category.replace(/-/g, " ") : "Doctors, Clinics & Hospitals")}
                {city ? ` in ${city}` : state ? ` in ${state}` : ""}
              </h1>
              <p className="text-xs text-slate-600">
                Showing <strong className="text-slate-900">{results.total}</strong> verified listings
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-slate-500 mr-1">Sort:</span>
              {[
                { key: "relevance", label: "Relevance" },
                { key: "rating", label: "Top Rated" },
                { key: "fee_asc", label: "Lowest Fee" },
                ...(lat !== undefined ? [{ key: "distance", label: "Nearest" }] : []),
                { key: "recent", label: "Newest" },
              ].map((s) => (
                <Link
                  key={s.key}
                  href={buildSortLink(s.key)}
                  className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                    sort === s.key
                      ? "bg-blue-700 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {s.label}
                </Link>
              ))}
            </div>
          </div>

          {results.items.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <SearchX className="mx-auto h-12 w-12 text-slate-300" />
              <h2 className="mt-3 text-lg font-bold text-slate-900">
                No matching healthcare listings found
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Try broadening your location, removing some filters, or searching another speciality.
              </p>
              <Link
                href="/search"
                className="mt-4 inline-block rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Clear All Filters
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {results.items.map((b) => (
                <ListingCard key={b.id} business={b} />
              ))}
            </div>
          )}

          {results.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              {page > 1 && (
                <Link
                  href={buildPageLink(page - 1)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Previous
                </Link>
              )}
              <span className="text-sm text-slate-600">
                Page {page} of {results.totalPages}
              </span>
              {page < results.totalPages && (
                <Link
                  href={buildPageLink(page + 1)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Next
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
