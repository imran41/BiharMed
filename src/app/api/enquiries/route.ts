import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { checkRateLimit, getClientIp, hashIp, sanitizeText } from "@/lib/security";
import { sendBookingAlerts } from "@/lib/notifications";
import { generateAlphanumericCode } from "@/lib/utils";
import { DPDP_CONSENT_TEXT_VERSION } from "@/lib/legal-drafts";
import { EnquiryType } from "@prisma/client";

const enquirySchema = z
  .object({
    businessId: z.string().min(1),
    customerName: z.string().min(2).max(100),
    customerPhone: z.string().min(10).max(15),
    customerEmail: z.string().email().optional().or(z.literal("")),
    enquiryType: z
      .enum(["ENQUIRY", "CALLBACK", "APPOINTMENT", "WHATSAPP_INTENT"])
      .default("ENQUIRY"),
    message: z.string().max(1000).optional().default(""),
    preferredDate: z.string().optional(),
    doctorId: z.string().optional(),
    source: z.string().max(40).optional(),
    consents: z
      .object({
        bookingConsent: z.boolean(),
        remindersConsent: z.boolean().optional(),
        marketingConsent: z.boolean().optional(),
        isMinor: z.boolean().optional(),
        guardianName: z.string().max(120).optional(),
        language: z.enum(["en", "hi"]).optional(),
      })
      .optional(),
  })
  .refine(
    (data) =>
      data.enquiryType !== "APPOINTMENT" ||
      (Boolean(data.customerEmail) && data.customerEmail!.trim().length > 0),
    {
      message: "Email address is required to book an appointment.",
      path: ["customerEmail"],
    }
  );

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`enquiry:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many enquiry requests." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid enquiry fields" },
        { status: 400 }
      );
    }

    if (parsed.data.consents) {
      if (!parsed.data.consents.bookingConsent) {
        return NextResponse.json(
          { error: "Please accept the required booking consent to proceed." },
          { status: 400 }
        );
      }
      if (parsed.data.consents.isMinor && !parsed.data.consents.guardianName?.trim()) {
        return NextResponse.json(
          { error: "Parent or legal guardian name is required for patients under 18." },
          { status: 400 }
        );
      }
    }

    const session = await auth();
    const business = await prisma.business.findUnique({
      where: { id: parsed.data.businessId },
      include: { owner: { include: { user: { select: { email: true } } } } },
    });

    if (!business) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    const slotDate =
      parsed.data.enquiryType === "APPOINTMENT" && parsed.data.preferredDate
        ? new Date(parsed.data.preferredDate)
        : null;

    if (parsed.data.enquiryType === "APPOINTMENT" && (!slotDate || Number.isNaN(slotDate.getTime()))) {
      return NextResponse.json(
        { error: "Please select a valid appointment date and time slot." },
        { status: 400 }
      );
    }

    const enquiry = await prisma.$transaction(async (tx) => {
      const isAppt = parsed.data.enquiryType === "APPOINTMENT";

      if (isAppt && slotDate) {
        // Advisory lock on (businessId, slotISO) prevents concurrent double-booking
        const lockKey = `${business.id}:${slotDate.toISOString()}`;
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${lockKey}))`;

        const existingSlot = await tx.enquiry.findFirst({
          where: {
            businessId: business.id,
            enquiryType: "APPOINTMENT",
            preferredDate: slotDate,
            status: { notIn: ["CLOSED", "SPAM"] },
            appointmentStatus: {
              notIn: ["CANCELLED_BY_PATIENT", "CANCELLED_BY_DOCTOR", "REJECTED"],
            },
          },
          select: { id: true },
        });

        if (existingSlot) {
          throw new Error("SLOT_ALREADY_BOOKED");
        }
      }

      let shortId = generateAlphanumericCode(5);
      for (let attempt = 0; attempt < 10; attempt++) {
        const clash = await tx.enquiry.findUnique({ where: { id: shortId }, select: { id: true } });
        if (!clash) break;
        shortId = generateAlphanumericCode(5);
      }

      const created = await tx.enquiry.create({
        data: {
          id: shortId,
          businessId: business.id,
          doctorId: parsed.data.doctorId || null,
          userId: session?.user?.id || null,
          customerName: sanitizeText(parsed.data.customerName),
          customerPhone: sanitizeText(parsed.data.customerPhone),
          customerEmail: parsed.data.customerEmail || null,
          enquiryType: parsed.data.enquiryType as EnquiryType,
          interactionType: "FORM",
          source: parsed.data.source ? sanitizeText(parsed.data.source) : "WEBSITE",
          message: sanitizeText(parsed.data.message || "Appointment request"),
          preferredDate: slotDate,
          appointmentStatus: isAppt ? "PENDING_CONFIRMATION" : null,
        },
      });

      await tx.recordActivity.create({
        data: {
          enquiryId: created.id,
          activityType: isAppt ? "NEW_APPOINTMENT_BOOKED" : "NEW_ENQUIRY_RECEIVED",
          description: isAppt
            ? `New appointment booked by ${sanitizeText(parsed.data.customerName)}`
            : `New ${parsed.data.enquiryType.toLowerCase()} received from ${sanitizeText(parsed.data.customerName)}`,
          performedById: session?.user?.id || null,
          performedByName: sanitizeText(parsed.data.customerName),
        },
      });

      await tx.business.update({
        where: { id: business.id },
        data: { enquiryCount: { increment: 1 } },
      });

      await tx.notification.create({
        data: {
          userId: business.owner.userId,
          title: `New ${parsed.data.enquiryType.toLowerCase()} for ${business.name}`,
          message: `${sanitizeText(parsed.data.customerName)} (${sanitizeText(parsed.data.customerPhone)}) sent an enquiry.`,
          type: "ENQUIRY",
          link: "/dashboard?tab=enquiries",
        },
      });

      const c = parsed.data.consents;
      if (c) {
        const ipHash = hashIp(ip);
        const subjectIdentifier = parsed.data.customerEmail || parsed.data.customerPhone;
        const lang = c.language || "en";
        const isMinor = Boolean(c.isMinor);
        const guardianName = isMinor && c.guardianName ? sanitizeText(c.guardianName) : null;
        const recordsToCreate = [
          {
            userId: session?.user?.id || null,
            subjectIdentifier,
            purpose: "BOOKING",
            textVersion: DPDP_CONSENT_TEXT_VERSION,
            language: lang,
            ipHash,
            status: "GIVEN",
            isMinor,
            isGuardianConsent: isMinor,
            guardianName,
          },
          ...(c.remindersConsent
            ? [
                {
                  userId: session?.user?.id || null,
                  subjectIdentifier,
                  purpose: "REMINDERS",
                  textVersion: DPDP_CONSENT_TEXT_VERSION,
                  language: lang,
                  ipHash,
                  status: "GIVEN",
                  isMinor,
                  isGuardianConsent: isMinor,
                  guardianName,
                },
              ]
            : []),
          ...(c.marketingConsent
            ? [
                {
                  userId: session?.user?.id || null,
                  subjectIdentifier,
                  purpose: "MARKETING",
                  textVersion: DPDP_CONSENT_TEXT_VERSION,
                  language: lang,
                  ipHash,
                  status: "GIVEN",
                  isMinor,
                  isGuardianConsent: isMinor,
                  guardianName,
                },
              ]
            : []),
        ];
        await tx.consentRecord.createMany({ data: recordsToCreate });
      }

      return created;
    });

    await sendBookingAlerts({
      businessName: business.name,
      ownerEmail: business.owner.user.email,
      customerName: sanitizeText(parsed.data.customerName),
      customerPhone: sanitizeText(parsed.data.customerPhone),
      customerEmail: parsed.data.customerEmail || null,
      enquiryType: parsed.data.enquiryType,
      slotLabel: parsed.data.preferredDate || null,
      message: sanitizeText(parsed.data.message),
    });

    return NextResponse.json(
      {
        message: "Enquiry sent successfully",
        enquiryId: enquiry.id,
        businessPhone: business.phone,
        businessWhatsapp: business.whatsappNumber || business.phone,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "SLOT_ALREADY_BOOKED") {
      return NextResponse.json(
        { error: "This time slot was just booked by another patient. Please pick another slot." },
        { status: 409 }
      );
    }
    console.error("Enquiry create error:", err);
    return NextResponse.json({ error: "Failed to submit enquiry" }, { status: 500 });
  }
}
