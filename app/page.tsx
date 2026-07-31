import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { getCurrentUser } from "@/src/lib/session";

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) redirect("/dashboard");

  return <LoginForm />;
}
