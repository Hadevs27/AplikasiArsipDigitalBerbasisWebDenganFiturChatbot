import { redirect } from "next/navigation";
import { DashboardApp } from "@/components/dashboard-app";
import { getDashboardData } from "@/src/lib/data";
import { getCurrentUser } from "@/src/lib/session";

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) redirect("/");

  const initialData = await getDashboardData(user);
  return <DashboardApp user={user} initialData={initialData} />;
}
