import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/security";

const trackSchema = z.object({
  businessId: z.string().min(1),
  action: z.enum(["CALL_BUTTON_CLICK", "WHATSAPP_BUTTON_CLICK", "PROFILE_VISIT"]),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`track:${ip}`, 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limited" }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = trackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    if (parsed.data.action === "CALL_BUTTON_CLICK") {
      await prisma.business.update({
        where: { id: parsed.data.businessId },
        data: { callClicks: { increment: 1 } },
      });
    } else if (parsed.data.action === "WHATSAPP_BUTTON_CLICK") {
      await prisma.business.update({
        where: { id: parsed.data.businessId },
        data: { whatsappClicks: { increment: 1 } },
      });
    } else if (parsed.data.action === "PROFILE_VISIT") {
      await prisma.business.update({
        where: { id: parsed.data.businessId },
        data: { profileVisits: { increment: 1 } },
      });
    }

    return NextResponse.json({ recorded: true });
  } catch {
    return NextResponse.json({ error: "Tracking failed" }, { status: 500 });
  }
}
