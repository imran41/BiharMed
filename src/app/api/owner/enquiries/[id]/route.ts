import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { sanitizeText } from "@/lib/security";
import { sendAppointmentStatusEmail } from "@/lib/notifications";
import { EnquiryStatus } from "@prisma/client";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authCheck = await requireRole(["BUSINESS_OWNER", "ADMIN"]);
  if (authCheck.error || !authCheck.session) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  const { id } = await params;
  const enquiry = await prisma.enquiry.findUnique({
    where: { id },
    include: {
      business: { include: { owner: true } },
      user: { select: { email: true } },
    },
  });

  if (!enquiry) {
    return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
  }

  if (
    authCheck.session.user.role !== "ADMIN" &&
    enquiry.business.owner.userId !== authCheck.session.user.id
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const updated = await prisma.enquiry.update({
    where: { id },
    data: {
      ...(body.status ? { status: body.status as EnquiryStatus } : {}),
      ...(body.status === "CONVERTED" && enquiry.enquiryType === "APPOINTMENT"
        ? { appointmentStatus: "CONFIRMED", statusChangedAt: new Date() }
        : {}),
      ...(body.ownerNotes !== undefined
        ? { ownerNotes: body.ownerNotes ? sanitizeText(body.ownerNotes) : null }
        : {}),
    },
  });

  const recipientEmail = enquiry.customerEmail || enquiry.user?.email;
  if (
    enquiry.enquiryType === "APPOINTMENT" &&
    body.status &&
    body.status !== enquiry.status &&
    recipientEmail
  ) {
    const statusLabel =
      body.status === "CONVERTED"
        ? "Confirmed"
        : body.status === "CLOSED"
        ? "Closed / Cancelled"
        : String(body.status);
    const slotFormatted = enquiry.preferredDate
      ? new Date(enquiry.preferredDate).toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
          dateStyle: "medium",
          timeStyle: "short",
        })
      : null;

    await sendAppointmentStatusEmail({
      toEmail: recipientEmail,
      customerName: enquiry.customerName,
      businessName: enquiry.business.name,
      statusLabel,
      slotFormatted,
      bookingId: updated.id,
    });
  }

  return NextResponse.json({ enquiry: updated });
}
