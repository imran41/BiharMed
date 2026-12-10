import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { z } from "zod";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { getPlatformSubscriptionState } from "@/lib/subscriptions";
import { PaymentPurpose, Prisma } from "@prisma/client";

const createOrderSchema = z.object({
  businessId: z.string().min(1),
  purpose: z.enum(["SUBSCRIPTION", "LEAD_PACKAGE", "SPONSORED_CAMPAIGN"]),
  planId: z.string().optional(),
  leadPackageCredits: z.number().int().min(10).max(500).optional(),
});

export async function POST(req: Request) {
  const authCheck = await requireRole(["BUSINESS_OWNER", "ADMIN"]);
  if (authCheck.error || !authCheck.session) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  const { config } = await getPlatformSubscriptionState();
  if (!config.premiumPlanEnabled || !config.paymentGatewayEnabled) {
    return NextResponse.json(
      { error: "Paid plans and payments are currently disabled." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payment request" }, { status: 400 });
    }

    const business = await prisma.business.findUnique({
      where: { id: parsed.data.businessId },
      include: { owner: true },
    });
    if (!business) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }
    if (
      authCheck.session.user.role !== "ADMIN" &&
      business.owner.userId !== authCheck.session.user.id
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    let amountInr = 0;
    const metadata: Record<string, unknown> = {};

    if (parsed.data.purpose === "SUBSCRIPTION") {
      if (!parsed.data.planId) {
        return NextResponse.json({ error: "planId is required" }, { status: 400 });
      }
      const plan = await prisma.subscriptionPlan.findUnique({
        where: { id: parsed.data.planId },
      });
      if (!plan) {
        return NextResponse.json({ error: "Plan not found" }, { status: 404 });
      }
      amountInr = plan.priceInr;
      metadata.planId = plan.id;
      metadata.planName = plan.name;
    } else if (parsed.data.purpose === "LEAD_PACKAGE") {
      const credits = parsed.data.leadPackageCredits || 25;
      amountInr = credits * 40; // ₹40 per lead credit
      metadata.leadCredits = credits;
    } else if (parsed.data.purpose === "SPONSORED_CAMPAIGN") {
      amountInr = 2999; // 30-day sponsored boost
      metadata.days = 30;
    }

    let razorpayOrderId = `order_dev_${crypto.randomBytes(8).toString("hex")}`;
    let isDevSimulation = true;

    if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
      const rzp = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });
      const order = await rzp.orders.create({
        amount: amountInr * 100,
        currency: "INR",
        receipt: `rcpt_${Date.now()}`,
      });
      razorpayOrderId = order.id;
      isDevSimulation = false;
    }

    const payment = await prisma.payment.create({
      data: {
        userId: authCheck.session.user.id,
        businessId: business.id,
        amountInr,
        currency: "INR",
        purpose: parsed.data.purpose as PaymentPurpose,
        razorpayOrderId,
        status: "CREATED",
        metadata: metadata as Prisma.InputJsonValue,
      },
    });

    return NextResponse.json({
      paymentId: payment.id,
      orderId: razorpayOrderId,
      amountInr,
      currency: "INR",
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || null,
      isDevSimulation,
    });
  } catch (err) {
    console.error("Create order error:", err);
    return NextResponse.json({ error: "Failed to create payment order" }, { status: 500 });
  }
}
