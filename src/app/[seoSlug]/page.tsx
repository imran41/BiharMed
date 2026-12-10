import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { resolveCategoryCitySlug } from "@/lib/seo-landing";
import { ListingCard } from "@/components/directory/listing-card";
import { SearchBar } from "@/components/directory/search-bar";
import { ChevronRight } from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ seoSlug: string }>;
}): Promise<Metadata> {
  const { seoSlug } = await params;
  const resolved = await resolveCategoryCitySlug(seoSlug);
  if (!resolved) return { title: "Not Found" };

  const title = `Best ${resolved.category.name} in ${resolved.city}`;
  const description = `Compare ${resolved.category.name.toLowerCase()} in ${resolved.city}, Bihar. View phone numbers, addresses, ratings, and open hours.`;

  return {
    title,
    description,
    alternates: { canonical: `/${seoSlug}` },
    openGraph: { title: `${title} | BiharMed`, description, url: `/${seoSlug}` },
    twitter: { card: "summary_large_image", title: `${title} | BiharMed`, description },
  };
}

export default async function SeoCategoryCityPage({
  params,
}: {
  params: Promise<{ seoSlug: string }>;
}) {
  const { seoSlug } = await params;
  const resolved = await resolveCategoryCitySlug(seoSlug);
  if (!resolved) notFound();

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const landingJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: resolved.category.name,
            item: `${baseUrl}/search?category=${resolved.category.slug}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: resolved.city,
            item: `${baseUrl}/${seoSlug}`,
          },
        ],
      },
      {
        "@type": "ItemList",
        name: `${resolved.category.name} in ${resolved.city}`,
        numberOfItems: resolved.results.total,
        itemListElement: resolved.results.items.slice(0, 10).map((b, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: b.name,
          url: `${baseUrl}/business/${b.slug}`,
        })),
      },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(landingJsonLd) }}
      />
      <nav className="flex items-center gap-1.5 text-xs text-slate-500">
        <Link href="/" className="hover:text-blue-700">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/search?category=${resolved.category.slug}`} className="hover:text-blue-700">
          {resolved.category.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-slate-800">{resolved.city}</span>
      </nav>

      <div className="rounded-2xl bg-[#28328C] p-6 text-white sm:p-8">
        <h1 className="text-2xl font-extrabold sm:text-3xl">
          {resolved.category.name} in {resolved.city}
        </h1>
        <p className="mt-2 text-sm text-blue-100">
          Discover {resolved.results.total} verified {resolved.category.name.toLowerCase()} in {resolved.city}.
        </p>
        <div className="mt-5">
          <SearchBar compact initialQuery={resolved.category.name} initialLocation={resolved.city} />
        </div>
      </div>

      <div className="space-y-4">
        {resolved.results.items.map((b) => (
          <ListingCard key={b.id} business={b} />
        ))}
      </div>
    </div>
  );
}
