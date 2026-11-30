import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/forms/auth-shell";
import { RegisterForm } from "@/components/forms/register-form";
import { getSession } from "@/lib/auth/session";
import { isDbConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Create account", robots: { index: false } };

export default async function RegisterPage() {
  if (await getSession()) redirect("/dashboard");
  return (
    <AuthShell title="Create your account." lede="Free. Keep a history of your checks and follow your reports through moderation." dbReady={isDbConfigured()}>
      <RegisterForm />
    </AuthShell>
  );
}
