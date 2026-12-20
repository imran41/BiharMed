import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { getClientIp, hashIp } from "@/lib/security";
import { DPDP_CONSENT_TEXT_VERSION } from "@/lib/legal-drafts";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const email = session.user.email || "";

  const [user, enquiries, reviews, consentRecords, deletionRequests, config] =
    await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          acceptedLegalVersion: true,
          createdAt: true,
        },
      }),
      prisma.enquiry.findMany({
        where: {
          OR: [{ userId }, ...(email ? [{ customerEmail: email }] : [])],
        },
        select: {
          id: true,
          enquiryType: true,
          status: true,
          appointmentStatus: true,
          preferredDate: true,
          createdAt: true,
          business: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 25,
      }),
      prisma.review.findMany({
        where: { userId },
        select: {
          id: true,
          rating: true,
          comment: true,
          createdAt: true,
          business: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 25,
      }),
      prisma.consentRecord.findMany({
        where: {
          OR: [{ userId }, ...(email ? [{ subjectIdentifier: email }] : [])],
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.dataDeletionRequest.findMany({
        where: { OR: [{ userId }, ...(email ? [{ userEmail: email }] : [])] },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.platformConfig.findUnique({
        where: { id: "default" },
        select: {
          grievanceOfficerName: true,
          grievanceOfficerEmail: true,
          grievanceResponseTime: true,
        },
      }),
    ]);

  return NextResponse.json({
    user,
    enquiries,
    reviews,
    consentRecords,
    deletionRequests,
    grievance: config || {
      grievanceOfficerName: "Grievance Officer (Draft)",
      grievanceOfficerEmail: "grievance@biharmed.com",
      grievanceResponseTime: "Within 48 business hours",
    },
  });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const purpose = String(body.purpose || "");
  const status = String(body.status || "");

  if (
    !["BOOKING", "REMINDERS", "MARKETING", "GUARDIAN_CONSENT"].includes(purpose) ||
    !["GIVEN", "WITHDRAWN"].includes(status)
  ) {
    return NextResponse.json({ error: "Invalid purpose or status" }, { status: 400 });
  }

  const record = await prisma.consentRecord.create({
    data: {
      userId: session.user.id,
      subjectIdentifier: session.user.email || null,
      purpose,
      textVersion: DPDP_CONSENT_TEXT_VERSION,
      language: body.language === "hi" ? "hi" : "en",
      ipHash: hashIp(getClientIp(req)),
      status,
    },
  });

  return NextResponse.json({ record }, { status: 201 });
}
