import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { logAudit, verifyRazorpaySignature } from "@/lib/security";
import { getPlatformSubscriptionState } from "@/lib/subscriptions";

const verifySchema = z.object({
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

export async function POST(req: Request) {
  const authCheck = await requireRole(["BUSINESS_OWNER", "ADMIN"]);
  if (authCheck.error || !authCheck.session) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  const { config } = await getPlatformSubscriptionState();
  if (!config.premiumPlanEnabled || !config.paymentGatewayEnabled) {
    return NextResponse.json(
      { error: "Payment gateway is currently disabled." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payment verification payload" }, { status: 400 });
    }

    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = parsed.data;
    const isValid = verifyRazorpaySignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    );

    if (!isValid) {
      return NextResponse.json({ error: "Invalid Razorpay signature" }, { status: 400 });
    }

    const payment = await prisma.payment.findUnique({
      where: { razorpayOrderId },
    });

    if (!payment || payment.status === "PAID") {
      return NextResponse.json({ error: "Order not found or already processed" }, { status: 400 });
    }

    const meta = (payment.metadata || {}) as Record<string, unknown>;

    await prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          razorpayPaymentId,
          razorpaySignature,
          status: "PAID",
        },
      });

      if (payment.businessId && payment.purpose === "SUBSCRIPTION" && meta.planId) {
        const plan = await tx.subscriptionPlan.findUnique({
          where: { id: String(meta.planId) },
        });
        if (plan) {
          const days =
            plan.billingCycle === "ANNUAL" ? 365 : plan.billingCycle === "QUARTERLY" ? 90 : 30;
          const endDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

          const sub = await tx.subscription.create({
            data: {
              businessId: payment.businessId,
              planId: plan.id,
              status: "ACTIVE",
              startDate: new Date(),
              endDate,
            },
          });

          await tx.payment.update({
            where: { id: payment.id },
            data: { subscriptionId: sub.id },
          });

          await tx.business.update({
            where: { id: payment.businessId },
            data: {
              listingTier: plan.tier,
              isFeatured: plan.tier !== "FREE",
              isSponsored: plan.tier === "SPONSORED",
            },
          });

          if (plan.leadCreditsIncluded > 0) {
            await tx.leadCredit.upsert({
              where: { businessId: payment.businessId },
              update: {
                balance: { increment: plan.leadCreditsIncluded },
                totalPurchased: { increment: plan.leadCreditsIncluded },
              },
              create: {
                businessId: payment.businessId,
                balance: plan.leadCreditsIncluded,
                totalPurchased: plan.leadCreditsIncluded,
              },
            });
          }
        }
      } else if (payment.businessId && payment.purpose === "LEAD_PACKAGE" && meta.leadCredits) {
        const credits = Number(meta.leadCredits);
        await tx.leadCredit.upsert({
          where: { businessId: payment.businessId },
          update: {
            balance: { increment: credits },
            totalPurchased: { increment: credits },
          },
          create: {
            businessId: payment.businessId,
            balance: credits,
            totalPurchased: credits,
          },
        });
      } else if (payment.businessId && payment.purpose === "SPONSORED_CAMPAIGN") {
        const endDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        await tx.sponsoredListing.create({
          data: {
            businessId: payment.businessId,
            placement: "SEARCH_TOP",
            startDate: new Date(),
            endDate,
            budgetInr: payment.amountInr,
            isActive: true,
          },
        });
        await tx.business.update({
          where: { id: payment.businessId },
          data: { isSponsored: true, isFeatured: true },
        });
      }
    });

    await logAudit({
      actorId: authCheck.session.user.id,
      action: "PAYMENT_VERIFIED",
      entityType: "PAYMENT",
      entityId: payment.id,
      details: { purpose: payment.purpose, amountInr: payment.amountInr },
    });

    return NextResponse.json({ message: "Payment verified and benefits activated!" });
  } catch (err) {
    console.error("Verify payment error:", err);
    return NextResponse.json({ error: "Payment verification failed" }, { status: 500 });
  }
}
