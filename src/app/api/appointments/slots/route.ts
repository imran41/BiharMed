import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const businessId = searchParams.get("businessId");
  const dateStr = searchParams.get("date"); // YYYY-MM-DD

  if (!businessId || !dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return NextResponse.json({ error: "businessId and date (YYYY-MM-DD) are required" }, { status: 400 });
  }

  const start = new Date(`${dateStr}T00:00:00+05:30`);
  const end = new Date(`${dateStr}T23:59:59+05:30`);
  const dayOfWeek = start.getDay();

  const [booked, business, hour] = await Promise.all([
    prisma.enquiry.findMany({
      where: {
        businessId,
        enquiryType: "APPOINTMENT",
        status: { notIn: ["CLOSED", "SPAM"] },
        appointmentStatus: { notIn: ["CANCELLED_BY_PATIENT", "CANCELLED_BY_DOCTOR", "REJECTED"] },
        preferredDate: { gte: start, lte: end },
      },
      select: { preferredDate: true },
    }),
    prisma.business.findUnique({
      where: { id: businessId },
      select: { blockedDates: true, socialLinks: true },
    }),
    prisma.businessHour.findUnique({
      where: { businessId_dayOfWeek: { businessId, dayOfWeek } },
    }),
  ]);

  const blockedList = Array.isArray(business?.blockedDates)
    ? (business.blockedDates as string[])
    : [];
  const isDateBlocked = blockedList.includes(dateStr);
  const isClosed = isDateBlocked || Boolean(hour?.isClosed);

  const shifts: { openTime: string; closeTime: string }[] = [];
  if (!isClosed) {
    if (hour) {
      shifts.push({ openTime: hour.openTime, closeTime: hour.closeTime });
      if (hour.shift2OpenTime && hour.shift2CloseTime) {
        shifts.push({ openTime: hour.shift2OpenTime, closeTime: hour.shift2CloseTime });
      }
    } else {
      shifts.push({ openTime: "09:00", closeTime: "21:00" });
    }
  }

  const bookedSlots = booked
    .filter((b) => b.preferredDate !== null)
    .map((b) => {
      const ist = new Date(
        b.preferredDate!.toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
      );
      const hh = String(ist.getHours()).padStart(2, "0");
      const mm = String(ist.getMinutes()).padStart(2, "0");
      return `${hh}:${mm}`;
    });

  const rawDuration =
    business?.socialLinks &&
    typeof business.socialLinks === "object" &&
    !Array.isArray(business.socialLinks) &&
    "slotDurationMinutes" in business.socialLinks
      ? Number((business.socialLinks as Record<string, unknown>).slotDurationMinutes)
      : 15;
  const slotDurationMinutes =
    Number.isFinite(rawDuration) && rawDuration >= 5 && rawDuration <= 120
      ? Math.round(rawDuration)
      : 15;

  return NextResponse.json({
    bookedSlots,
    isClosed,
    isDateBlocked,
    shifts,
    slotDurationMinutes,
  });
}
