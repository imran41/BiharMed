import { prisma } from "./prisma";
import { calculateDistanceKm, isBusinessOpenNow } from "./utils";
import type { BusinessType, Prisma } from "@prisma/client";

export interface SearchFilters {
  q?: string;
  category?: string;
  businessType?: string;
  state?: string;
  city?: string;
  locality?: string;
  pinCode?: string;
  minRating?: number;
  verified?: boolean;
  openNow?: boolean;
  maxFee?: number;
  lat?: number;
  lng?: number;
  maxDistanceKm?: number;
  sort?: "relevance" | "rating" | "fee_asc" | "distance" | "recent";
  page?: number;
  limit?: number;
}

export async function searchBusinesses(filters: SearchFilters) {
  const page = Math.max(1, filters.page || 1);
  const limit = Math.min(24, Math.max(1, filters.limit || 10));

  const where: Prisma.BusinessWhereInput = {
    status: "APPROVED",
    deletedAt: null,
  };

  const andConditions: Prisma.BusinessWhereInput[] = [];

  if (filters.q) {
    const q = filters.q.trim();
    andConditions.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { category: { name: { contains: q, mode: "insensitive" } } },
        { doctors: { some: { name: { contains: q, mode: "insensitive" } } } },
        { doctors: { some: { specialization: { contains: q, mode: "insensitive" } } } },
        { services: { some: { name: { contains: q, mode: "insensitive" } } } },
        { location: { city: { contains: q, mode: "insensitive" } } },
        { location: { locality: { contains: q, mode: "insensitive" } } },
        { location: { pinCode: { startsWith: q } } },
      ],
    });
  }

  if (filters.category) {
    andConditions.push({
      category: { slug: filters.category },
    });
  }

  if (filters.businessType) {
    if (filters.businessType === "DOCTOR") {
      andConditions.push({
        OR: [
          { businessType: "DOCTOR" },
          { doctors: { some: {} } },
          {
            category: {
              slug: {
                in: [
                  "general-physicians",
                  "cardiologists",
                  "dermatologists",
                  "dentists",
                  "neurologists",
                  "orthopaedic-doctors",
                  "paediatricians",
                  "gynaecologists",
                  "eye-specialists",
                  "ent-specialists",
                ],
              },
            },
          },
        ],
      });
    } else {
      andConditions.push({
        businessType: filters.businessType as BusinessType,
      });
    }
  }

  if (filters.state) {
    andConditions.push({
      location: { state: { equals: filters.state.trim(), mode: "insensitive" } },
    });
  }

  if (filters.city) {
    const c = filters.city.trim();
    andConditions.push({
      location: {
        OR: [
          { city: { contains: c, mode: "insensitive" } },
          { area: { contains: c, mode: "insensitive" } },
        ],
      },
    });
  }

  if (filters.locality) {
    andConditions.push({
      location: {
        OR: [
          { locality: { contains: filters.locality.trim(), mode: "insensitive" } },
          { area: { contains: filters.locality.trim(), mode: "insensitive" } },
        ],
      },
    });
  }

  if (filters.pinCode) {
    andConditions.push({
      location: { pinCode: { startsWith: filters.pinCode.trim() } },
    });
  }

  if (filters.minRating && filters.minRating > 0) {
    andConditions.push({
      averageRating: { gte: filters.minRating },
    });
  }

  if (filters.verified) {
    andConditions.push({ isVerified: true });
  }

  if (filters.maxFee && filters.maxFee > 0) {
    andConditions.push({
      consultationFeeMin: { lte: filters.maxFee },
    });
  }

  if (andConditions.length > 0) {
    where.AND = andConditions;
  }

  const orderBy: Prisma.BusinessOrderByWithRelationInput[] =
    filters.sort === "rating"
      ? [{ averageRating: "desc" }, { totalReviews: "desc" }]
      : filters.sort === "fee_asc"
      ? [{ consultationFeeMin: "asc" }]
      : filters.sort === "recent"
      ? [{ createdAt: "desc" }]
      : [{ isSponsored: "desc" }, { isFeatured: "desc" }, { averageRating: "desc" }];

  const needsInMemoryFilter = Boolean(
    filters.openNow ||
      (filters.maxDistanceKm && filters.lat !== undefined && filters.lng !== undefined) ||
      (filters.sort === "distance" && filters.lat !== undefined && filters.lng !== undefined)
  );

  if (!needsInMemoryFilter) {
    const [total, pageRows] = await Promise.all([
      prisma.business.count({ where }),
      prisma.business.findMany({
        where,
        include: {
          category: true,
          location: true,
          hours: true,
          doctors: { take: 3 },
          services: { take: 3 },
          images: { orderBy: { sortOrder: "asc" }, take: 3 },
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const items = pageRows.map((b) => {
      const openStatus = isBusinessOpenNow(b.hours);
      const targetLat = b.latitude ?? b.location.latitude;
      const targetLng = b.longitude ?? b.location.longitude;
      const distanceKm =
        filters.lat !== undefined &&
        filters.lng !== undefined &&
        targetLat !== null &&
        targetLng !== null
          ? calculateDistanceKm(filters.lat, filters.lng, targetLat, targetLng)
          : null;
      return { ...b, openStatus, distanceKm };
    });

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  const allMatches = await prisma.business.findMany({
    where,
    include: {
      category: true,
      location: true,
      hours: true,
      doctors: { take: 3 },
      services: { take: 3 },
      images: { orderBy: { sortOrder: "asc" }, take: 3 },
    },
    orderBy,
  });

  // Compute live Open Now + optional distance (fall back to location coordinates if business lat/lng is null)
  let enriched = allMatches.map((b) => {
    const openStatus = isBusinessOpenNow(b.hours);
    const targetLat = b.latitude ?? b.location.latitude;
    const targetLng = b.longitude ?? b.location.longitude;
    const distanceKm =
      filters.lat !== undefined &&
      filters.lng !== undefined &&
      targetLat !== null &&
      targetLng !== null
        ? calculateDistanceKm(filters.lat, filters.lng, targetLat, targetLng)
        : null;
    return {
      ...b,
      openStatus,
      distanceKm,
    };
  });

  if (filters.openNow) {
    enriched = enriched.filter((b) => b.openStatus.isOpen);
  }

  if (filters.maxDistanceKm && filters.lat !== undefined && filters.lng !== undefined) {
    enriched = enriched.filter(
      (b) => b.distanceKm !== null && b.distanceKm <= filters.maxDistanceKm!
    );
  }

  if (filters.sort === "distance" && filters.lat !== undefined && filters.lng !== undefined) {
    enriched.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
  }

  const total = enriched.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const items = enriched.slice((page - 1) * limit, page * limit);

  return {
    items,
    total,
    page,
    limit,
    totalPages,
  };
}
