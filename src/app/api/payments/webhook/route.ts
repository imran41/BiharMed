import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { getPlatformSubscriptionState } from "@/lib/subscriptions";
import { Prisma } from "@prisma/client";

export async function POST(req: Request) {
  const { config } = await getPlatformSubscriptionState();
  if (!config.paymentGatewayEnabled) {
    return NextResponse.json({ error: "Payment gateway is disabled" }, { status: 403 });
  }

  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = req.headers.get("x-razorpay-signature");
  const rawBody = await req.text();

  if (!webhookSecret || !signature) {
    return NextResponse.json({ error: "Missing webhook signature or secret" }, { status: 400 });
  }

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  const payload = JSON.parse(rawBody) as {
    event: string;
    payload?: { payment?: { entity?: { id?: string; order_id?: string; amount?: number } } };
  };

  const eventId = req.headers.get("x-razorpay-event-id") || `${payload.event}_${Date.now()}`;
  const orderId = payload.payload?.payment?.entity?.order_id;
  const paymentId = payload.payload?.payment?.entity?.id;
  const amountInr = Math.round((payload.payload?.payment?.entity?.amount || 0) / 100);

  const payment = orderId
    ? await prisma.payment.findUnique({ where: { razorpayOrderId: orderId } })
    : null;

  await prisma.subscriptionTransaction.upsert({
    where: { razorpayEventId: eventId },
    update: {},
    create: {
      subscriptionId: payment?.subscriptionId || null,
      userId: payment?.userId || null,
      eventType: payload.event.toUpperCase().replace(/\./g, "_"),
      razorpayEventId: eventId,
      amountInr,
      currency: config.currency,
      status: payload.event === "payment.failed" ? "FAILED" : "RECORDED",
      rawPayload: payload as unknown as Prisma.InputJsonValue,
    },
  });

  if (payment && payload.event === "payment.failed") {
    await prisma.payment.update({
      where: { id: payment.id },
      data: { status: "FAILED", razorpayPaymentId: paymentId || null },
    });
  }

  return NextResponse.json({ received: true });
}
