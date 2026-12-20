import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { PrivacyDataClient } from "@/components/compliance/privacy-data-client";

export const dynamic = "force-dynamic";

export default async function PrivacyDataPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/privacy-data");
  }
  return <PrivacyDataClient />;
}
