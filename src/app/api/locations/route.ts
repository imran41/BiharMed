import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  const city = searchParams.get("city")?.trim() || "";

  const where: Record<string, unknown> = {};
  if (city) {
    where.city = { equals: city, mode: "insensitive" };
  }
  if (q) {
    where.OR = [
      { city: { contains: q, mode: "insensitive" } },
      { locality: { contains: q, mode: "insensitive" } },
      { area: { contains: q, mode: "insensitive" } },
      { state: { contains: q, mode: "insensitive" } },
      { pinCode: { startsWith: q } },
    ];
  }

  const locations = await prisma.location.findMany({
    where,
    orderBy: [{ isPopular: "desc" }, { city: "asc" }, { locality: "asc" }],
    take: 30,
  });

  const cities = await prisma.location.findMany({
    select: { city: true, state: true },
    distinct: ["city"],
    orderBy: { city: "asc" },
  });

  return NextResponse.json({ locations, cities });
}
