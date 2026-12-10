import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { MyAppointmentsClient } from "@/components/directory/my-appointments-client";

export const dynamic = "force-dynamic";

export default async function MyAppointmentsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return <MyAppointmentsClient />;
}
