import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, sanitizeText } from "@/lib/security";

const reportSchema = z.object({
  reviewId: z.string().min(1),
  reason: z.string().min(5).max(300),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`report-review:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many reports" }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = reportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Provide a valid reason" }, { status: 400 });
    }

    const updated = await prisma.review.update({
      where: { id: parsed.data.reviewId },
      data: {
        reportCount: { increment: 1 },
        reportReason: sanitizeText(parsed.data.reason),
        status: "FLAGGED",
      },
    });

    return NextResponse.json({ message: "Review reported for moderation", status: updated.status });
  } catch {
    return NextResponse.json({ error: "Failed to report review" }, { status: 500 });
  }
}
