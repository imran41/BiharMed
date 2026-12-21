import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { sendSignupOtpEmail } from "@/lib/notifications";

const resendSchema = z.object({
  email: z.string().email(),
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
    if (!parsed.success) {
      return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase().trim();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }
    if (user.emailVerified) {
      return NextResponse.json({ error: "Email is already verified. Please sign in." }, { status: 400 });
    }

    const otpCode = String(crypto.randomInt(100000, 999999));
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: { otpCode, otpExpiresAt },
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
