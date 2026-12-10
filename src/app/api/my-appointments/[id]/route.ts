import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await prisma.enquiry.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
  }

  const isOwner =
    existing.userId === session.user.id ||
    (session.user.email && existing.customerEmail === session.user.email);

  if (!isOwner) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();

  if (body.action === "CANCEL") {
    const updated = await prisma.enquiry.update({
      where: { id },
      data: {
        status: "CLOSED",
        appointmentStatus: "CANCELLED_BY_PATIENT",
        statusChangedAt: new Date(),
        ownerNotes: "Cancelled by patient",
      },
    });
    await prisma.recordActivity.create({
      data: {
        enquiryId: id,
        activityType: "APPOINTMENT_CANCELLED",
        description: "Appointment cancelled by patient",
        performedById: session.user.id,
        performedByName: session.user.name || "Patient",
      },
    });
    return NextResponse.json({ appointment: updated });
  }

  if (body.action === "RESCHEDULE" && body.preferredDate) {
    const updated = await prisma.enquiry.update({
      where: { id },
      data: {
        preferredDate: new Date(body.preferredDate),
        status: "NEW",
        appointmentStatus: "RESCHEDULED",
        statusChangedAt: new Date(),
        message: body.slotLabel
          ? `[Rescheduled Slot: ${body.slotLabel} (5-min)] ${existing.message.replace(/^\[.*?\]\s*/, "")}`
          : existing.message,
      },
    });
    await prisma.recordActivity.create({
      data: {
        enquiryId: id,
        activityType: "APPOINTMENT_RESCHEDULED",
        description: `Appointment rescheduled by patient to ${body.slotLabel || body.preferredDate}`,
        performedById: session.user.id,
        performedByName: session.user.name || "Patient",
      },
    });
    return NextResponse.json({ appointment: updated });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
