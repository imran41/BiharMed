import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, logAudit, sanitizeText } from "@/lib/security";
import { DPDP_CONSENT_TEXT_VERSION } from "@/lib/legal-drafts";
import { hashOtp, unsealPendingSignup } from "@/lib/pending-signup";

const verifySchema = z.object({
  email: z.string().email().optional(),
  pendingToken: z.string().min(10).optional(),
  otp: z.string().length(6),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`verify-otp:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many attempts" }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success || (!parsed.data.pendingToken && !parsed.data.email)) {
      return NextResponse.json({ error: "Invalid email or 6-digit OTP" }, { status: 400 });
    }

    // 1. New flow: create user ONLY after OTP verification succeeds
    if (parsed.data.pendingToken) {
      const pending = unsealPendingSignup(parsed.data.pendingToken);
      if (!pending) {
        return NextResponse.json(
          { error: "Signup session expired or invalid. Please register again." },
          { status: 400 }
        );
      }

      if (Date.now() > pending.otpExpiresAt) {
        return NextResponse.json({ error: "OTP has expired. Please click Resend OTP." }, { status: 400 });
      }

      if (hashOtp(parsed.data.otp) !== pending.otpHash) {
        return NextResponse.json({ error: "Incorrect OTP" }, { status: 400 });
      }

      const existingEmail = await prisma.user.findUnique({
        where: { email: pending.email },
        select: { id: true },
      });
      if (existingEmail) {
        return NextResponse.json({ error: "Email ID already exists. Please sign in." }, { status: 409 });
      }

      if (pending.phone) {
        const existingPhone = await prisma.user.findFirst({
          where: { phone: pending.phone },
          select: { id: true },
        });
        if (existingPhone) {
          return NextResponse.json({ error: "Phone number already exists." }, { status: 409 });
        }
      }

      const user = await prisma.$transaction(async (tx) => {
        const created = await tx.user.create({
          data: {
            name: pending.name,
            email: pending.email,
            phone: pending.phone,
            passwordHash: pending.passwordHash,
            role: pending.role,
            emailVerified: new Date(),
            phoneVerified: pending.phone ? new Date() : null,
            consentAcceptedAt: new Date(),
          },
        });

        if (pending.role === "BUSINESS_OWNER") {
          await tx.businessOwner.create({
            data: {
              userId: created.id,
              companyName: pending.companyName ? sanitizeText(pending.companyName) : null,
              medicalRegNo: pending.medicalRegNo ? sanitizeText(pending.medicalRegNo) : null,
            },
          });

          if (pending.state && pending.city && pending.area) {
            const sState = sanitizeText(pending.state);
            const sDistrict = pending.district
              ? sanitizeText(pending.district)
              : sanitizeText(pending.city);
            const sCity = sanitizeText(pending.city);
            const sArea = sanitizeText(pending.area);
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

        const c = pending.consents;
        const isMinor = Boolean(c?.isMinor);
        const guardianName = isMinor && c?.guardianName ? sanitizeText(c.guardianName) : null;
        const lang = c?.language || "en";
        await tx.consentRecord.createMany({
          data: [
            {
              userId: created.id,
              subjectIdentifier: pending.email,
              purpose: "BOOKING",
              textVersion: DPDP_CONSENT_TEXT_VERSION,
              language: lang,
              ipHash: pending.ipHash,
              status: "GIVEN",
              isMinor,
              isGuardianConsent: isMinor,
              guardianName,
            },
            ...(c?.remindersConsent
              ? [
                  {
                    userId: created.id,
                    subjectIdentifier: pending.email,
                    purpose: "REMINDERS",
                    textVersion: DPDP_CONSENT_TEXT_VERSION,
                    language: lang,
                    ipHash: pending.ipHash,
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
                    subjectIdentifier: pending.email,
                    purpose: "MARKETING",
                    textVersion: DPDP_CONSENT_TEXT_VERSION,
                    language: lang,
                    ipHash: pending.ipHash,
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
        action: "USER_REGISTERED_OTP_VERIFIED",
        entityType: "USER",
        entityId: user.id,
        details: { role: user.role },
        ipAddress: ip,
      });

      return NextResponse.json({ message: "Account verified and created successfully." });
    }

    // 2. Fallback for any legacy unverified DB users
    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email!.toLowerCase().trim() },
    });

    if (!user || !user.otpCode || !user.otpExpiresAt) {
      return NextResponse.json({ error: "No active OTP found" }, { status: 400 });
    }

    if (user.otpExpiresAt < new Date()) {
      return NextResponse.json({ error: "OTP has expired" }, { status: 400 });
    }

    if (user.otpCode !== parsed.data.otp) {
      return NextResponse.json({ error: "Incorrect OTP" }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: new Date(),
        phoneVerified: user.phone ? new Date() : null,
        otpCode: null,
        otpExpiresAt: null,
      },
    });

    await logAudit({
      actorId: user.id,
      action: "OTP_VERIFIED",
      entityType: "USER",
      entityId: user.id,
      ipAddress: ip,
    });

    return NextResponse.json({ message: "Account verified successfully. You can now log in." });
  } catch (err) {
    console.error("OTP verify error:", err);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
