import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { sendSignupOtpEmail } from "@/lib/notifications";
import { hashOtp, sealPendingSignup, unsealPendingSignup } from "@/lib/pending-signup";

const resendSchema = z.object({
  email: z.string().email().optional(),
  pendingToken: z.string().min(10).optional(),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`resend-otp:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many OTP requests. Please wait a minute." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = resendSchema.safeParse(body);
    if (!parsed.success || (!parsed.data.pendingToken && !parsed.data.email)) {
      return NextResponse.json({ error: "Pending signup session or email is required" }, { status: 400 });
    }

    const otpCode = String(crypto.randomInt(100000, 999999));

    if (parsed.data.pendingToken) {
      const pending = unsealPendingSignup(parsed.data.pendingToken);
      if (!pending) {
        return NextResponse.json(
          { error: "Signup session expired. Please submit the registration form again." },
          { status: 400 }
        );
      }

      const existing = await prisma.user.findUnique({
        where: { email: pending.email },
        select: { id: true },
      });
      if (existing) {
        return NextResponse.json({ error: "Email ID already exists. Please sign in." }, { status: 409 });
      }

      const nextToken = sealPendingSignup({
        ...pending,
        otpHash: hashOtp(otpCode),
        otpExpiresAt: Date.now() + 10 * 60 * 1000,
      });

      const emailSent = await sendSignupOtpEmail({
        email: pending.email,
        name: pending.name,
        otp: otpCode,
      });

      if (!emailSent) {
        return NextResponse.json(
          { error: "Unable to send OTP email right now. Please check email settings." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        message: "A new 6-digit OTP has been sent to your email.",
        pendingToken: nextToken,
      });
    }

    const email = parsed.data.email!.toLowerCase().trim();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ error: "Account not found. Please register again." }, { status: 404 });
    }
    if (user.emailVerified) {
      return NextResponse.json({ error: "Email is already verified. Please sign in." }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { otpCode, otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000) },
    });

    const emailSent = await sendSignupOtpEmail({
      email: user.email,
      name: user.name,
      otp: otpCode,
    });

    if (!emailSent) {
      return NextResponse.json(
        { error: "Unable to send OTP email right now. Please check email settings." },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: "A new 6-digit OTP has been sent to your email." });
  } catch (err) {
    console.error("Resend OTP error:", err);
    return NextResponse.json({ error: "Failed to resend OTP" }, { status: 500 });
  }
}
