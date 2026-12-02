"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { AlertCircle, LoaderCircle, LogIn } from "lucide-react";
import { TextField } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { safeCallback } from "@/lib/utils";

export function LoginForm({ googleReady, callbackUrl, initialError }: { googleReady: boolean; callbackUrl?: string; initialError?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [openingGoogle, setOpeningGoogle] = useState(false);
  const [error, setError] = useState<string | null>(initialError === "OAuthAccountNotLinked"
    ? "Use the sign-in method you originally used for this account."
    : initialError ? "Sign-in did not finish. Please try again." : null);
  const busy = loading || openingGoogle;

  async function continueWithGoogle() {
    setOpeningGoogle(true);
    setError(null);
    try {
      await signIn("google", { callbackUrl: safeCallback(callbackUrl) });
    } catch {
      setOpeningGoogle(false);
      setError("Could not open Google. Check your connection and try again.");
    }
  }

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
    <form onSubmit={submit} noValidate className="terminal-form auth-form flex flex-col gap-5">
      <button type="button" className="auth-google" disabled={!googleReady || busy} onClick={continueWithGoogle} aria-describedby={googleReady ? undefined : "google-status"}>
        {openingGoogle ? <LoaderCircle className="size-5 motion-safe:animate-spin" aria-hidden /> : (
          <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
            <path fill="#4285F4" d="M43.61 24.46c0-1.36-.12-2.66-.35-3.92H24v7.42h11a9.4 9.4 0 0 1-4.08 6.17v5.12h6.61c3.87-3.57 6.08-8.83 6.08-14.79Z"/>
            <path fill="#34A853" d="M24 44c5.51 0 10.14-1.82 13.53-4.75l-6.61-5.12c-1.84 1.23-4.2 1.96-6.92 1.96-5.32 0-9.84-3.59-11.46-8.43H5.71v5.29A20 20 0 0 0 24 44Z"/>
            <path fill="#FBBC05" d="M12.54 27.66a12 12 0 0 1 0-7.32v-5.29H5.71a20 20 0 0 0 0 17.9Z"/>
            <path fill="#EA4335" d="M24 11.91c3 0 5.68 1.03 7.8 3.06l5.84-5.84A19.58 19.58 0 0 0 24 4 20 20 0 0 0 5.71 15.05l6.83 5.29C14.16 15.5 18.68 11.91 24 11.91Z"/>
          </svg>
        )}
        {openingGoogle ? "Opening Google…" : "Continue with Google"}
      </button>
      {!googleReady && <p id="google-status" className="-mt-3 text-center text-sm text-fg-muted">Google sign-in is unavailable on this instance.</p>}
      <div className="auth-divider">or sign in with email</div>
      <TextField id="login-email" label="Email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} />
      <TextField id="login-password" label="Password" type="password" autoComplete="current-password" required maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} />
      {error ? (
        <p role="alert" className="flex items-start gap-2 rounded-2xl bg-risk-high/10 p-4 text-sm text-risk-high ring-1 ring-risk-high/25">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> {error}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={busy} className="mt-1 w-full">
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
