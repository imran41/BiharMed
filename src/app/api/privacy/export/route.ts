import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const email = session.user.email || "";

  const [user, enquiries, reviews, consentRecords, deletionRequests] =
    await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          consentAcceptedAt: true,
          acceptedLegalVersion: true,
          createdAt: true,
        },
      }),
      prisma.enquiry.findMany({
        where: { OR: [{ userId }, ...(email ? [{ customerEmail: email }] : [])] },
        select: {
          id: true,
          enquiryType: true,
          status: true,
          appointmentStatus: true,
          preferredDate: true,
          message: true,
          createdAt: true,
          business: { select: { name: true } },
        },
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
      }),
      prisma.consentRecord.findMany({
        where: { OR: [{ userId }, ...(email ? [{ subjectIdentifier: email }] : [])] },
        orderBy: { createdAt: "desc" },
      }),
      prisma.dataDeletionRequest.findMany({
        where: { OR: [{ userId }, ...(email ? [{ userEmail: email }] : [])] },
        orderBy: { createdAt: "desc" },
      }),
    ]);

  const payload = {
    exportedAt: new Date().toISOString(),
    note: "BiharMed DPDP Data Export (Draft)",
    user,
    enquiries,
    reviews,
    consentHistory: consentRecords,
    deletionRequests,
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="biharmed-my-data-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}
