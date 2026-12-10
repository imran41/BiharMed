import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const categories = await prisma.businessCategory.findMany({
    where: { isActive: true },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    include: {
      _count: {
        select: {
          businesses: {
            where: { status: "APPROVED", deletedAt: null },
          },
        },
      },
    },
  });

  return NextResponse.json({ categories });
}
