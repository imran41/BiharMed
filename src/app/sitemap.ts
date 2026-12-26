import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { getBaseUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rawBase = getBaseUrl();
  const baseUrl = rawBase.includes("localhost") ? "https://dizcura.in" : rawBase;

  const [businesses] = await Promise.all([
    prisma.business.findMany({
      where: { status: "APPROVED", deletedAt: null },
      select: {
        slug: true,
        updatedAt: true,
        category: { select: { slug: true } },
        location: { select: { city: true } },
      },
    }),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/search`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/faq`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${baseUrl}/privacy`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/terms`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/medical-disclaimer`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/refund-policy`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/content-policy`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.4 },
    { url: `${baseUrl}/grievance-redressal`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
  ];

  // Dynamic category + Bihar city landing pages only where approved listings actually exist (avoids thin pages)
  const seenLandingSlugs = new Set<string>();
  const landingRoutes: MetadataRoute.Sitemap = [];
  for (const b of businesses) {
    const citySlug = b.location.city.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const landingPath = `${b.category.slug}-in-${citySlug}`;
    if (!seenLandingSlugs.has(landingPath)) {
      seenLandingSlugs.add(landingPath);
      landingRoutes.push({
        url: `${baseUrl}/${landingPath}`,
        lastModified: b.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  }

  const businessRoutes: MetadataRoute.Sitemap = businesses.map((b) => ({
    url: `${baseUrl}/business/${b.slug}`,
    lastModified: b.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...landingRoutes, ...businessRoutes];
}
