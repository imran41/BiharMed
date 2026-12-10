import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { sanitizeText } from "@/lib/security";

export async function POST(req: Request) {
  const authCheck = await requireRole(["BUSINESS_OWNER", "ADMIN"]);
  if (authCheck.error || !authCheck.session) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  const body = await req.json();
  const { reviewId, responseText } = body;
  if (!reviewId || !responseText || String(responseText).trim().length < 3) {
    return NextResponse.json({ error: "Response text is required" }, { status: 400 });
  }

  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    include: { business: { include: { owner: true } } },
  });

  if (!review) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }

  if (
    authCheck.session.user.role !== "ADMIN" &&
    review.business.owner.userId !== authCheck.session.user.id
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const response = await prisma.reviewResponse.upsert({
    where: { reviewId },
    update: { responseText: sanitizeText(responseText) },
    create: {
      reviewId,
      responderId: authCheck.session.user.id,
      responseText: sanitizeText(responseText),
    },
  });

  return NextResponse.json({ response }, { status: 201 });
}
