import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hashIp } from "@/lib/security";

async function getCurrentLegalVersion(): Promise<{
  currentVersion: string;
  privacyVersion: string;
  termsVersion: string;
}> {
  const docs = await prisma.legalDocument.findMany({
    where: { slug: { in: ["privacy", "terms"] } },
    select: { slug: true, version: true },
  });
  const map = new Map(docs.map((d) => [d.slug, d.version]));
  const privacyVersion = map.get("privacy") || "1.0-draft";
  const termsVersion = map.get("terms") || "1.0-draft";
  return {
    currentVersion: `privacy:${privacyVersion}|terms:${termsVersion}`,
    privacyVersion,
    termsVersion,
  };
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ needsReaccept: false });
  }

  const [user, versions] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { acceptedLegalVersion: true, isActive: true },
    }),
    getCurrentLegalVersion(),
  ]);

  if (!user || !user.isActive) {
    return NextResponse.json({ needsReaccept: false });
  }

  // Only prompt if user previously accepted an older version OR hasn't accepted the latest version
  const needsReaccept = user.acceptedLegalVersion !== versions.currentVersion;
  return NextResponse.json({
    needsReaccept,
    ...versions,
  });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const versions = await getCurrentLegalVersion();
  const rawIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "";
  const ipHash = rawIp ? hashIp(rawIp) : null;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: session.user.id },
      data: { acceptedLegalVersion: versions.currentVersion },
    }),
    prisma.consentRecord.create({
      data: {
        userId: session.user.id,
        purpose: "BOOKING",
        textVersion: versions.currentVersion,
        language: "en-hi",
        ipHash,
        status: "GIVEN",
      },
    }),
  ]);

  return NextResponse.json({ ok: true, acceptedVersion: versions.currentVersion });
}
