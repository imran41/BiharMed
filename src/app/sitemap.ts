import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const [businesses, categories] = await Promise.all([
    prisma.business.findMany({
      where: { status: "APPROVED", deletedAt: null },
      select: {
        slug: true,
        updatedAt: true,
        category: { select: { slug: true } },
        location: { select: { city: true } },
      },
    }),
    prisma.businessCategory.findMany({
      where: { isActive: true },
      select: { slug: true },
    }),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/search`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/privacy`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/terms`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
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

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${baseUrl}/search?category=${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const businessRoutes: MetadataRoute.Sitemap = businesses.map((b) => ({
    url: `${baseUrl}/business/${b.slug}`,
    lastModified: b.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...landingRoutes, ...categoryRoutes, ...businessRoutes];
}
