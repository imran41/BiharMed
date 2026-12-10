import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const appointments = await prisma.enquiry.findMany({
    where: {
      OR: [
        { userId: session.user.id },
        ...(session.user.email ? [{ customerEmail: session.user.email }] : []),
      ],
    },
    include: {
      business: {
        select: {
          id: true,
          name: true,
          slug: true,
          phone: true,
          addressLine1: true,
          location: { select: { city: true, locality: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ appointments });
}
