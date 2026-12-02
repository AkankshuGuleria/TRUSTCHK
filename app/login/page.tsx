import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/forms/auth-shell";
import { LoginForm } from "@/components/forms/login-form";
import { safeCallback } from "@/lib/utils";
import { getSession } from "@/lib/auth/session";
import { isDbConfigured, isGoogleLoginConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string; error?: string }> }) {
  const sp = await searchParams;
  const session = await getSession();
  if (session) redirect(safeCallback(sp.callbackUrl));
  return (
    <AuthShell title="Welcome back." lede="Sign in to see your saved checks and reports." dbReady={isDbConfigured()}>
      <LoginForm googleReady={isGoogleLoginConfigured()} callbackUrl={typeof sp.callbackUrl === "string" ? sp.callbackUrl : undefined} initialError={typeof sp.error === "string" ? sp.error : undefined} />
    </AuthShell>
  );
}
