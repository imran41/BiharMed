import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const config = await prisma.platformConfig.findUnique({
      where: { id: "default" },
      select: { analyticsEnabled: true },
    });
    return NextResponse.json({ analyticsEnabled: Boolean(config?.analyticsEnabled) });
  } catch {
    return NextResponse.json({ analyticsEnabled: false });
  }
}
