import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { checkRateLimit, getClientIp, sanitizeText } from "@/lib/security";

const reportSchema = z.object({
  businessId: z.string().min(1),
  reasonCategory: z.enum([
    "FAKE_DOCTOR",
    "MISLEADING_CLAIM",
    "WRONG_INFO",
    "INAPPROPRIATE",
    "OTHER",
  ]),
  details: z.string().min(5).max(1000),
  reporterEmail: z.string().email().optional().or(z.literal("")),
});

const CATEGORY_LABELS: Record<string, string> = {
  FAKE_DOCTOR: "Fake doctor / unverified credentials",
  MISLEADING_CLAIM: "Misleading cure or advertising claim",
  WRONG_INFO: "Wrong address, phone, or fee info",
  INAPPROPRIATE: "Inappropriate content",
  OTHER: "Other issue",
};

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`report-listing:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many reports. Please try again later." }, { status: 429 });
  }

  try {
    const session = await auth();
    const body = await req.json();
    const parsed = reportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid report submission" },
        { status: 400 }
      );
    }

    const business = await prisma.business.findUnique({
      where: { id: parsed.data.businessId },
      select: { id: true, name: true },
    });
    if (!business) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    const reporterEmail =
      session?.user?.email || parsed.data.reporterEmail || "anonymous@biharmed.com";

    const complaint = await prisma.complaint.create({
      data: {
        businessId: business.id,
        reporterId: session?.user?.id || null,
        reporterEmail,
        category: parsed.data.reasonCategory,
        subject: `${CATEGORY_LABELS[parsed.data.reasonCategory]} — ${business.name}`,
        description: sanitizeText(parsed.data.details),
        status: "OPEN",
      },
    });

    return NextResponse.json(
      {
        id: complaint.id,
        message: "Thank you. Your report has been sent to our moderation team for review.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Listing report error:", err);
    return NextResponse.json({ error: "Failed to submit report" }, { status: 500 });
  }
}
