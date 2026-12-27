import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, hashIp, sanitizeText } from "@/lib/security";
import { sendSignupOtpEmail } from "@/lib/notifications";
import { hashOtp, sealPendingSignup } from "@/lib/pending-signup";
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

    const cleanName = sanitizeText(parsed.data.name);
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const otpCode = String(crypto.randomInt(100000, 999999));
    const otpExpiresAt = Date.now() + 10 * 60 * 1000;

    // Account is NOT created in DB until OTP verification succeeds
    const pendingToken = sealPendingSignup({
      name: cleanName,
      email,
      phone,
      passwordHash,
      role: parsed.data.role as UserRole,
      companyName: parsed.data.companyName,
      medicalRegNo: parsed.data.medicalRegNo,
      state: parsed.data.state,
      district: parsed.data.district,
      city: parsed.data.city,
      area: parsed.data.area,
      consents: parsed.data.consents,
      ipHash: hashIp(ip),
      otpHash: hashOtp(otpCode),
      otpExpiresAt,
    });

    const emailSent = await sendSignupOtpEmail({
      email,
      name: cleanName,
      otp: otpCode,
    });

    return NextResponse.json(
      {
        message: emailSent
          ? "OTP sent to your email. Please verify to complete signup."
          : "Unable to send OTP email right now. Please try Resend OTP.",
        emailSent,
        email,
        pendingToken,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
