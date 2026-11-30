"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { AlertCircle, UserPlus } from "lucide-react";
import { TextField } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function strength(pw: string) {
  let s = 0;
  if (pw.length >= 10) s++;
  if (pw.length >= 14) s++;
  if (/[a-z]/i.test(pw) && /\d/.test(pw)) s++;
  if (/[^a-z0-9]/i.test(pw)) s++;
  return s;
}

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const score = useMemo(() => strength(password), [password]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const local: Record<string, string> = {};
    if (name.trim().length < 2) local.name = "Enter your name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) local.email = "Enter a valid email";
    if (password.length < 10 || !/[a-z]/i.test(password) || !/\d/.test(password)) local.password = "Use 10+ characters with at least one letter and one number";
    if (!agree) local.agree = "Please accept the terms";
    setFields(local);
    if (Object.keys(local).length) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string> };
      if (!res.ok) {
        setFields(data.fields ?? {});
        setError(res.status === 429 ? "Too many sign-ups from this connection. Try again later." : data.error ?? "Could not create the account.");
        return;
      }
      const login = await signIn("credentials", { email, password, redirect: false });
      router.push(login && !login.error ? "/dashboard" : "/login");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="terminal-form flex flex-col gap-5">
      <TextField id="reg-name" label="Name" autoComplete="name" required maxLength={80} value={name} error={fields.name} onChange={(e) => setName(e.target.value)} />
      <TextField id="reg-email" label="Email" type="email" autoComplete="email" required maxLength={254} value={email} error={fields.email} onChange={(e) => setEmail(e.target.value)} />
      <div>
        <TextField
          id="reg-password"
          label="Password"
          type="password"
          autoComplete="new-password"
          required
          maxLength={128}
          help="At least 10 characters, with a letter and a number."
          value={password}
          error={fields.password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <div className="mt-2 grid grid-cols-4 gap-1.5" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={cn("h-1 rounded-full transition-colors duration-300", i < score ? (score < 2 ? "bg-risk-high" : score < 3 ? "bg-risk-moderate" : "bg-mint") : "bg-white/10")} />
          ))}
        </div>
      </div>
      <label className="flex cursor-pointer items-start gap-3 text-sm text-fg-muted">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 size-4 accent-[#2FF3C5]" aria-invalid={fields.agree ? true : undefined} />
        <span>
          I agree to the{" "}
          <Link href="/terms" className="text-mint hover:underline">
            terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-mint hover:underline">
            privacy policy
          </Link>
          .{fields.agree ? <span className="mt-1 block text-[13px] text-risk-high">{fields.agree}</span> : null}
        </span>
      </label>
      {error ? (
        <p role="alert" className="flex items-start gap-2 rounded-2xl bg-risk-high/10 p-4 text-sm text-risk-high ring-1 ring-risk-high/25">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> {error}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={loading} className="w-full">
        <UserPlus className="size-4" aria-hidden /> {loading ? "Creating account" : "Create account"}
      </Button>
      <p className="text-center text-sm text-fg-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-mint hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
