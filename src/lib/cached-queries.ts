import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";

export const getActiveCategories = unstable_cache(
  async () => {
    return prisma.businessCategory.findMany({
      where: { isActive: true },
      orderBy: [{ displayOrder: "asc" }],
    });
  },
  ["active-categories-v1"],
  { revalidate: 60 }
);

export const getPopularCities = unstable_cache(
  async () => {
    return prisma.location.findMany({
      where: { isPopular: true },
      select: { city: true, state: true },
      distinct: ["city"],
      take: 6,
    });
  },
  ["popular-cities-v1"],
  { revalidate: 60 }
);

export const getDirectoryCities = unstable_cache(
  async () => {
    return prisma.location.findMany({
      select: { city: true },
      distinct: ["city"],
      orderBy: { city: "asc" },
    });
  },
  ["directory-cities-v1"],
  { revalidate: 60 }
);
