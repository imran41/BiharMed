import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { checkRateLimit, getClientIp, sanitizeText } from "@/lib/security";

const reviewSchema = z.object({
  businessId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(120).optional(),
  comment: z.string().min(10).max(1000),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`review:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Please sign in to submit a review." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review" },
        { status: 400 }
      );
    }

    // Prevent duplicate reviews
    const existing = await prisma.review.findUnique({
      where: {
        businessId_userId: {
          businessId: parsed.data.businessId,
          userId: session.user.id,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "You have already reviewed this healthcare business." },
        { status: 409 }
      );
    }

    // Only customers with a verifiable interaction (prior enquiry) receive the verified interaction badge
    const priorEnquiry = await prisma.enquiry.findFirst({
      where: {
        businessId: parsed.data.businessId,
        userId: session.user.id,
      },
    });

    const review = await prisma.$transaction(async (tx) => {
      const created = await tx.review.create({
        data: {
          businessId: parsed.data.businessId,
          userId: session.user.id,
          rating: parsed.data.rating,
          title: parsed.data.title ? sanitizeText(parsed.data.title) : null,
          comment: sanitizeText(parsed.data.comment),
          isVerifiedInteraction: Boolean(priorEnquiry),
          status: "PUBLISHED",
        },
      });

      const stats = await tx.review.aggregate({
        where: { businessId: parsed.data.businessId, status: "PUBLISHED" },
        _avg: { rating: true },
        _count: { rating: true },
      });

      await tx.business.update({
        where: { id: parsed.data.businessId },
        data: {
          averageRating: Math.round((stats._avg.rating || 0) * 10) / 10,
          totalReviews: stats._count.rating,
        },
      });

      return created;
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    console.error("Review error:", err);
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }
}
