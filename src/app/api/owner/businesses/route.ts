import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { logAudit, sanitizeText } from "@/lib/security";
import { slugify, parseGoogleMapsCoords } from "@/lib/utils";
import { getPlatformSubscriptionState } from "@/lib/subscriptions";
import { normalizeBlocklist, scanTextForBlockedPhrases } from "@/lib/content-moderation";
import { BusinessType } from "@prisma/client";

const createBusinessSchema = z.object({
  name: z.string().min(3).max(150),
  doctorName: z.string().max(150).optional(),
  categoryId: z.string().min(1),
  locationId: z.string().optional(),
  manualLocation: z
    .object({
      state: z.string().optional(),
      district: z.string().optional(),
      city: z.string().min(2).max(100),
      locality: z.string().min(2).max(100),
      pinCode: z.string().min(4).max(12),
    })
    .optional(),
  businessType: z.enum([
    "DOCTOR",
    "CLINIC",
    "HOSPITAL",
    "DIAGNOSTIC_CENTRE",
    "PATHOLOGY_LAB",
    "PHARMACY",
    "PHYSIOTHERAPY",
    "VETERINARY",
  ]),
  description: z.string().min(20).max(2000),
  phone: z.string().min(10).max(15),
  whatsappNumber: z.string().max(15).optional(),
  email: z.string().email().optional().or(z.literal("")),
  website: z.string().url().optional().or(z.literal("")),
  addressLine1: z.string().min(5).max(200),
  landmark: z.string().max(150).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  googleMapsUrl: z.string().max(500).optional(),
  consultationFeeMin: z.number().int().min(0).optional(),
  consultationFeeMax: z.number().int().min(0).optional(),
  autoApprove: z.boolean().optional(),
});

export async function GET() {
  const authCheck = await requireRole(["BUSINESS_OWNER", "ADMIN"]);
  if (authCheck.error || !authCheck.session) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  const owner = await prisma.businessOwner.findUnique({
    where: { userId: authCheck.session.user.id },
  });

  if (!owner && authCheck.session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Business owner profile not found" }, { status: 404 });
  }

  const businesses = await prisma.business.findMany({
    where: owner ? { ownerId: owner.id } : {},
    include: {
      category: true,
      location: true,
      hours: { orderBy: { dayOfWeek: "asc" } },
      services: true,
      doctors: true,
      branches: { include: { location: true } },
      images: true,
      leadCredit: true,
      subscriptions: {
        where: { status: "ACTIVE" },
        include: { plan: true },
        take: 1,
      },
      verificationRequests: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
  });

  const businessIds = businesses.map((b) => b.id);

  const [{ config, flagsMap, plans }, enquiries, reviews] = await Promise.all([
    getPlatformSubscriptionState(),
    prisma.enquiry.findMany({
      where: { businessId: { in: businessIds } },
      include: { business: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.review.findMany({
      where: { businessId: { in: businessIds } },
      include: {
        business: { select: { name: true } },
        user: { select: { name: true } },
        response: true,
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  return NextResponse.json({
    businesses,
    enquiries,
    reviews,
    plans: config.premiumPlanEnabled ? plans : plans.filter((p) => p.priceInr === 0),
    platformConfig: config,
    featureFlags: flagsMap,
  });
}

export async function POST(req: Request) {
  const authCheck = await requireRole(["BUSINESS_OWNER", "ADMIN"]);
  if (authCheck.error || !authCheck.session) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  try {
    const body = await req.json();
    const parsed = createBusinessSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid listing data" },
        { status: 400 }
      );
    }

    let owner = await prisma.businessOwner.findUnique({
      where: { userId: authCheck.session.user.id },
    });
    if (!owner) {
      owner = await prisma.businessOwner.create({
        data: { userId: authCheck.session.user.id },
      });
    }

    const baseSlug = slugify(parsed.data.name);
    const uniqueSlug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;
    const parsedCoords = parseGoogleMapsCoords(parsed.data.googleMapsUrl);
    const latitude = parsed.data.latitude ?? parsedCoords?.latitude ?? null;
    const longitude = parsed.data.longitude ?? parsedCoords?.longitude ?? null;

    let resolvedLocationId = parsed.data.locationId;
    if (parsed.data.manualLocation) {
      const mCity = sanitizeText(parsed.data.manualLocation.city);
      const mState = sanitizeText(parsed.data.manualLocation.state || "Bihar");
      const mDistrict = sanitizeText(parsed.data.manualLocation.district || mCity);
      const mLocality = sanitizeText(parsed.data.manualLocation.locality);
      const mPin = sanitizeText(parsed.data.manualLocation.pinCode);

      const existingLoc = await prisma.location.findFirst({
        where: {
          state: { equals: mState, mode: "insensitive" },
          city: { equals: mCity, mode: "insensitive" },
          locality: { equals: mLocality, mode: "insensitive" },
          pinCode: mPin,
        },
      });

      if (existingLoc) {
        resolvedLocationId = existingLoc.id;
      } else {
        const locSlug = `${slugify(`${mCity}-${mLocality}-${mPin}`)}-${Math.random().toString(36).slice(2, 5)}`;
        const createdLoc = await prisma.location.create({
          data: {
            country: "India",
            state: mState,
            city: mCity,
            area: mDistrict,
            locality: mLocality,
            pinCode: mPin,
            slug: locSlug,
            latitude,
            longitude,
          },
        });
        resolvedLocationId = createdLoc.id;
      }
    }

    if (!resolvedLocationId) {
      return NextResponse.json(
        { error: "Please select a Bihar district, locality, and PIN code." },
        { status: 400 }
      );
    }

    const [cat, platformCfg] = await Promise.all([
      prisma.businessCategory.findUnique({
        where: { id: parsed.data.categoryId },
        select: { name: true },
      }),
      prisma.platformConfig.findUnique({
        where: { id: "global" },
        select: { contentBlocklist: true },
      }),
    ]);

    const blocklist = normalizeBlocklist(platformCfg?.contentBlocklist);
    const contentScan = scanTextForBlockedPhrases(
      [parsed.data.name, parsed.data.doctorName, parsed.data.description],
      blocklist
    );

    const initialStatus = contentScan.flagged
      ? "NEEDS_REVIEW"
      : authCheck.session.user.role === "ADMIN" && parsed.data.autoApprove
        ? "APPROVED"
        : "PENDING";

    const business = await prisma.business.create({
      data: {
        ownerId: owner.id,
        categoryId: parsed.data.categoryId,
        locationId: resolvedLocationId,
        name: sanitizeText(parsed.data.name),
        slug: uniqueSlug,
        businessType: parsed.data.businessType as BusinessType,
        description: sanitizeText(parsed.data.description),
        phone: sanitizeText(parsed.data.phone),
        whatsappNumber: parsed.data.whatsappNumber
          ? sanitizeText(parsed.data.whatsappNumber)
          : null,
        email: parsed.data.email || null,
        website: parsed.data.website || null,
        addressLine1: sanitizeText(parsed.data.addressLine1),
        landmark: parsed.data.landmark ? sanitizeText(parsed.data.landmark) : null,
        latitude,
        longitude,
        consultationFeeMin: parsed.data.consultationFeeMin ?? null,
        consultationFeeMax: parsed.data.consultationFeeMax ?? null,
        status: initialStatus,
        flaggedPhrases: contentScan.flagged ? contentScan.matches : undefined,
        moderationReason: contentScan.flagged
          ? `Flagged restricted phrase(s): ${contentScan.matches.join(", ")}`
          : null,
        isVerified:
          !contentScan.flagged &&
          authCheck.session.user.role === "ADMIN" &&
          Boolean(parsed.data.autoApprove),
        ...(parsed.data.doctorName?.trim() || parsed.data.businessType === "DOCTOR"
          ? {
              doctors: {
                create: {
                  name: sanitizeText(parsed.data.doctorName?.trim() || parsed.data.name),
                  specialization: cat?.name || "Specialist",
                  qualification: "MBBS",
                  consultationFee: parsed.data.consultationFeeMin ?? null,
                },
              },
            }
          : {}),
        hours: {
          create: [0, 1, 2, 3, 4, 5, 6].map((day) => ({
            dayOfWeek: day,
            openTime: "09:00",
            closeTime: "21:00",
            isClosed: day === 0,
          })),
        },
        leadCredit: {
          create: { balance: 5, totalPurchased: 5 },
        },
        activities: {
          create: [
            {
              actionType: "BUSINESS_REGISTERED",
              newStatus:
                authCheck.session.user.role === "ADMIN" && parsed.data.autoApprove
                  ? "APPROVED"
                  : "PENDING",
              description: "Business listing registered on BiharMed.",
              actorId: authCheck.session.user.id,
              actorName: authCheck.session.user.name || authCheck.session.user.email || "User",
            },
            {
              actionType: contentScan.flagged ? "CONTENT_FLAGGED" : "LISTING_SUBMITTED",
              newStatus: initialStatus,
              description: contentScan.flagged
                ? `Saved as NEEDS_REVIEW due to flagged phrase(s): ${contentScan.matches.join(", ")}`
                : "Listing submitted for verification and approval.",
              actorId: authCheck.session.user.id,
              actorName: authCheck.session.user.name || authCheck.session.user.email || "User",
            },
          ],
        },
      },
    });

    await logAudit({
      actorId: authCheck.session.user.id,
      action: "BUSINESS_CREATED",
      entityType: "BUSINESS",
      entityId: business.id,
      details: { name: business.name, contentFlagged: contentScan.flagged },
    });

    return NextResponse.json(
      {
        business,
        contentFlagged: contentScan.flagged,
        flaggedPhrases: contentScan.matches,
        warningMessage: contentScan.flagged
          ? `Your listing was saved as NEEDS_REVIEW because it contains restricted phrase(s): ${contentScan.matches.join(", ")}. Please edit or wait for admin review.`
          : null,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create business error:", err);
    return NextResponse.json({ error: "Failed to create listing" }, { status: 500 });
  }
}
