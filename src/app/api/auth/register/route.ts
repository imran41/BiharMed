import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, hashIp, logAudit, sanitizeText } from "@/lib/security";
import { DPDP_CONSENT_TEXT_VERSION } from "@/lib/legal-drafts";
import { sendSignupOtpEmail } from "@/lib/notifications";
import { UserRole } from "@prisma/client";

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(10).max(15).optional(),
  password: z.string().min(6).max(100),
  role: z.enum(["CUSTOMER", "BUSINESS_OWNER"]).default("CUSTOMER"),
  companyName: z.string().max(150).optional(),
  medicalRegNo: z.string().max(80).optional(),
  state: z.string().max(100).optional(),
  district: z.string().max(100).optional(),
  city: z.string().max(100).optional(),
  area: z.string().max(150).optional(),
  consentAccepted: z.literal(true, {
    message: "You must accept the privacy & terms consent.",
  }),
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
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`register:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase().trim();
    const phone = parsed.data.phone?.trim() || null;

    const existingEmail = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existingEmail) {
      return NextResponse.json(
        { error: "Email ID already exists." },
        { status: 409 }
      );
    }

    if (phone) {
      const existingPhone = await prisma.user.findFirst({
        where: { phone },
        select: { id: true },
      });
      if (existingPhone) {
        return NextResponse.json(
          { error: "Phone number already exists." },
          { status: 409 }
        );
      }
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const otpCode = String(crypto.randomInt(100000, 999999));
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name: sanitizeText(parsed.data.name),
          email,
          phone,
          passwordHash,
          role: parsed.data.role as UserRole,
          otpCode,
          otpExpiresAt,
          consentAcceptedAt: new Date(),
        },
      });

      if (parsed.data.role === "BUSINESS_OWNER") {
        await tx.businessOwner.create({
          data: {
            userId: created.id,
            companyName: parsed.data.companyName ? sanitizeText(parsed.data.companyName) : null,
            medicalRegNo: parsed.data.medicalRegNo ? sanitizeText(parsed.data.medicalRegNo) : null,
          },
        });

        if (parsed.data.state && parsed.data.city && parsed.data.area) {
          const sState = sanitizeText(parsed.data.state);
          const sDistrict = parsed.data.district ? sanitizeText(parsed.data.district) : sanitizeText(parsed.data.city);
          const sCity = sanitizeText(parsed.data.city);
          const sArea = sanitizeText(parsed.data.area);
          const existingLoc = await tx.location.findFirst({
            where: {
              state: { equals: sState, mode: "insensitive" },
              city: { equals: sCity, mode: "insensitive" },
              locality: { equals: sArea, mode: "insensitive" },
            },
          });
          if (!existingLoc) {
            const locSlug = `${sCity}-${sArea}-${Math.random().toString(36).slice(2, 6)}`
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "");
            await tx.location.create({
              data: {
                country: "India",
                state: sState,
                city: sCity,
                area: sDistrict,
                locality: sArea,
                pinCode: "000000",
                slug: locSlug,
              },
            });
          }
        }
      }

      const ipHash = hashIp(ip);
      const c = parsed.data.consents;
      const isMinor = Boolean(c?.isMinor);
      const guardianName = isMinor && c?.guardianName ? sanitizeText(c.guardianName) : null;
      const lang = c?.language || "en";
      await tx.consentRecord.createMany({
        data: [
          {
            userId: created.id,
            subjectIdentifier: email,
            purpose: "BOOKING",
            textVersion: DPDP_CONSENT_TEXT_VERSION,
            language: lang,
            ipHash,
            status: "GIVEN",
            isMinor,
            isGuardianConsent: isMinor,
            guardianName,
          },
          ...(c?.remindersConsent
            ? [
                {
                  userId: created.id,
                  subjectIdentifier: email,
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
          ...(c?.marketingConsent
            ? [
                {
                  userId: created.id,
                  subjectIdentifier: email,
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
        ],
      });

      return created;
    });

    await logAudit({
      actorId: user.id,
      action: "USER_REGISTERED",
      entityType: "USER",
      entityId: user.id,
      details: {
        role: user.role,
        ...(parsed.data.state ? { state: parsed.data.state } : {}),
        ...(parsed.data.district ? { district: parsed.data.district } : {}),
        ...(parsed.data.city ? { city: parsed.data.city } : {}),
        ...(parsed.data.area ? { area: parsed.data.area } : {}),
      },
      ipAddress: ip,
    });

    const emailSent = await sendSignupOtpEmail({
      email: user.email,
      name: user.name,
      otp: otpCode,
    });

    return NextResponse.json(
      {
        message: emailSent
          ? "OTP sent to your email. Please verify to complete signup."
          : "Account created, but email delivery failed. Please use Resend OTP or contact support.",
        emailSent,
        userId: user.id,
        email: user.email,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
