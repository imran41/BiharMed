import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { OwnerDashboardClient } from "@/components/dashboard/owner-dashboard-client";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  if (session.user.role !== "BUSINESS_OWNER" && session.user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#28328C]">Doctor Access Required</h1>
        <p className="mt-2 text-sm text-slate-600">
          Your account is registered as a Patient. Sign in with a Doctor account to view appointments and manage your clinic listing.
        </p>
      </div>
    );
  }

  const [categories, locations] = await Promise.all([
    prisma.businessCategory.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
      select: { id: true, name: true },
    }),
    prisma.location.findMany({
      orderBy: [{ city: "asc" }, { locality: "asc" }],
      select: { id: true, city: true, locality: true, pinCode: true },
    }),
  ]);

  return <OwnerDashboardClient categories={categories} locations={locations} />;
}
