import { prisma } from "./prisma";
import { searchBusinesses } from "./search";

export async function resolveCategoryCitySlug(slug: string) {
  const match = slug.match(/^(.+)-in-(.+)$/i);
  if (!match) return null;

  const rawCategory = match[1].toLowerCase().replace(/-/g, " ");
  const rawCity = match[2].toLowerCase().replace(/-/g, " ");

  const categories = await prisma.businessCategory.findMany({
    where: { isActive: true },
  });

  // Match singular or plural category names/slugs
  const category = categories.find((c) => {
    const cName = c.name.toLowerCase();
    const cSlug = c.slug.toLowerCase().replace(/-/g, " ");
    return (
      cSlug === rawCategory ||
      cName === rawCategory ||
      cSlug.startsWith(rawCategory) ||
      rawCategory.startsWith(cSlug.replace(/s$/, ""))
    );
  });

  if (!category) return null;

  const location = await prisma.location.findFirst({
    where: {
      city: { equals: rawCity, mode: "insensitive" },
    },
  });

  if (!location) return null;

  const results = await searchBusinesses({
    category: category.slug,
    city: location.city,
    limit: 20,
  });

  return {
    category,
    city: location.city,
    state: location.state,
    results,
  };
}
