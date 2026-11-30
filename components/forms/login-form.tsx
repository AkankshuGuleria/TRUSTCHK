"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { AlertCircle, LogIn } from "lucide-react";
import { TextField } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { safeCallback } from "@/lib/utils";

export function LoginForm({ callbackUrl, initialError }: { callbackUrl?: string; initialError?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError ? "Sign-in failed. Check your details and try again." : null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email || !password) {
      setError("Enter your email and password.");
      return;
    }
    setLoading(true);
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (!res || res.error) {
      // Same message for unknown email, wrong password or lockout: no account enumeration.
      setError("That email and password combination did not work. After several attempts, sign-in pauses for 15 minutes.");
      return;
    }
    router.push(safeCallback(callbackUrl));
    router.refresh();
  };

  return (
    <form onSubmit={submit} noValidate className="terminal-form flex flex-col gap-5">
      <TextField id="login-email" label="Email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} />
      <TextField id="login-password" label="Password" type="password" autoComplete="current-password" required maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} />
      {error ? (
        <p role="alert" className="flex items-start gap-2 rounded-2xl bg-risk-high/10 p-4 text-sm text-risk-high ring-1 ring-risk-high/25">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> {error}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={loading} className="mt-1 w-full">
        <LogIn className="size-4" aria-hidden /> {loading ? "Signing in" : "Sign in"}
      </Button>
      <p className="text-center text-sm text-fg-muted">
        New here?{" "}
        <Link href="/register" className="font-medium text-mint hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
