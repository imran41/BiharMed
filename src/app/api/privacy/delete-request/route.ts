import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { sanitizeText } from "@/lib/security";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const existingPending = await prisma.dataDeletionRequest.findFirst({
    where: {
      userId: session.user.id,
      status: { in: ["PENDING", "IN_PROGRESS"] },
    },
  });

  if (existingPending) {
    return NextResponse.json(
      { error: "You already have an active deletion request in progress." },
      { status: 409 }
    );
  }

  const expectedCompletionAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const request = await prisma.dataDeletionRequest.create({
    data: {
      userId: session.user.id,
      userEmail: session.user.email || "",
      status: "PENDING",
      reason: body.reason ? sanitizeText(String(body.reason)) : null,
      expectedCompletionAt,
    },
  });

  return NextResponse.json({ request }, { status: 201 });
}
