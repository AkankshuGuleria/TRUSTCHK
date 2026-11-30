"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  Award,
  Briefcase,
  Building2,
  Globe2,
  GraduationCap,
  Link2,
  Mail,
  MessageSquareWarning,
  Presentation,
  RotateCcw,
  ScanSearch,
  Sparkles,
} from "lucide-react";
import { CATEGORIES, getCategory } from "@/lib/data/categories";
import { TextAreaField, TextField } from "@/components/ui/field";
import { Button, ButtonLink } from "@/components/ui/button";
import { ReportView, type ReportData } from "@/components/verify/report-view";
import { PREFILL_KEY } from "@/components/home/quick-check";
import { cn } from "@/lib/utils";

const ICONS: Record<string, typeof Building2> = {
  company: Building2,
  job: Briefcase,
  internship: Sparkles,
  training: Presentation,
  course: Award,
  scholarship: GraduationCap,
  email: Mail,
  website: Globe2,
  message: MessageSquareWarning,
};

const SCAN_STEPS = ["Reading the details", "Checking domains and senders", "Matching community reports", "Researching public sources when available"];

type ApiResponse = { id?: string; stored: boolean; result: ReportData } | { error: string; fields?: Record<string, string> };

export function VerifyClient({ initialCategory }: { initialCategory?: string }) {
  const [category, setCategory] = useState(getCategory(initialCategory).value);
  const [values, setValues] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [report, setReport] = useState<{ data: ReportData; id?: string } | null>(null);
  const [scanStep, setScanStep] = useState(0);
  const resultRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const autoRun = useRef(false);

  const def = getCategory(category);

  // Pick up anything pasted on the homepage (sessionStorage, never the URL).
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(PREFILL_KEY);
      if (!raw) return;
      sessionStorage.removeItem(PREFILL_KEY);
      const parsed = JSON.parse(raw) as { category?: string; fields?: Record<string, string>; auto?: boolean };
      if (parsed.category) setCategory(getCategory(parsed.category).value);
      if (parsed.fields && typeof parsed.fields === "object") {
        const safe: Record<string, string> = {};
        for (const [k, v] of Object.entries(parsed.fields)) if (typeof v === "string") safe[k] = v.slice(0, 4000);
        setValues(safe);
      }
      autoRun.current = Boolean(parsed.auto);
    } catch {
      /* ignore malformed storage */
    }
  }, []);

  useEffect(() => {
    if (autoRun.current && Object.keys(values).length) {
      autoRun.current = false;
      formRef.current?.requestSubmit();
    }
  }, [values]);

  useEffect(() => {
    if (status !== "loading") return;
    setScanStep(0);
    const id = window.setInterval(() => setScanStep((s) => Math.min(s + 1, SCAN_STEPS.length - 1)), 1500);
    return () => window.clearInterval(id);
  }, [status]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    const fields: Record<string, string> = {};
    for (const f of def.fields) {
      const v = (values[f.name] ?? "").trim();
      if (v) fields[f.name] = v;
    }
    const missing = def.fields.find((f) => f.required && !fields[f.name]);
    if (missing) {
      setFieldErrors({ [missing.name]: `${missing.label} is required` });
      return;
    }

    setStatus("loading");
    
    try {
      const res = await fetch("/api/verification", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ category, fields }),
        signal: AbortSignal.timeout(35000),
      });
      const data = (await res.json().catch(() => ({ error: "Unexpected response" }))) as ApiResponse;

      if (!res.ok || "error" in data) {
        const err = "error" in data ? data : { error: "Verification failed" };
        const mapped: Record<string, string> = {};
        for (const [k, v] of Object.entries(err.fields ?? {})) mapped[k.replace(/^fields\.?/, "") || def.fields[0].name] = v;
        setFieldErrors(mapped);
        setError(res.status === 429 ? "You are checking very quickly. Please wait a moment and try again." : err.error);
        setStatus("error");
        return;
      }
      setReport({ data: data.result, id: data.id });
      setStatus("done");
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }));
    } catch {
      setError("Network error. Check your connection and try again.");
      setStatus("error");
    }
  };

  const reset = () => {
    setValues({});
    setReport(null);
    setStatus("idle");
    setError(null);
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <div className="container pb-10">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        {/* Category picker */}
        <fieldset className="min-w-0">
          <legend className="mb-3 text-sm font-medium text-fg">What do you want to check?</legend>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
            {CATEGORIES.map((c) => {
              const Icon = ICONS[c.value];
              const active = c.value === category;
              return (
                <label
                  key={c.value}
                  className={cn(
                    "relative flex shrink-0 cursor-pointer flex-col gap-3 rounded-3xl p-4 transition-all duration-300 lg:shrink",
                    active ? "clay shadow-glow-plasma" : "bg-white/[0.03] ring-1 ring-white/[0.07] hover:bg-white/[0.06]",
                  )}
                >
                  <input
                    type="radio"
                    name="category"
                    value={c.value}
                    checked={active}
                    onChange={() => {
                      setCategory(c.value);
                      setFieldErrors({});
                    }}
                    className="sr-only"
                  />
                  <Icon className={cn("size-5", active ? "text-mint" : "text-fg-dim")} aria-hidden />
                  <span className={cn("whitespace-nowrap text-sm font-medium", active ? "text-fg" : "text-fg-muted")}>{c.label}</span>
                  {active ? <motion.span layoutId="cat-dot" className="absolute right-4 top-4 size-2 rounded-full bg-mint" /> : null}
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Form */}
        <form data-title="Investigation / input" ref={formRef} onSubmit={submit} noValidate className="terminal-form relative overflow-hidden p-6 md:p-8" aria-busy={status === "loading"}>
          <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-plasma/20 blur-3xl" aria-hidden />
          <AnimatePresence mode="wait">
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="relative flex flex-col gap-5"
            >
              <div>
                <h2 className="font-display text-2xl font-bold text-fg">{def.label}</h2>
                <p className="mt-1 text-sm text-fg-muted">{def.blurb}</p>
              </div>
              {def.fields.map((f) => {
                const common = {
                  id: `f-${f.name}`,
                  label: f.label,
                  placeholder: f.placeholder,
                  help: f.help,
                  required: f.required,
                  error: fieldErrors[f.name],
                  value: values[f.name] ?? "",
                  maxLength: 4000,
                };
                return f.kind === "textarea" ? (
                  <TextAreaField key={f.name} {...common} rows={5} onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))} />
                ) : (
                  <TextField
                    key={f.name}
                    {...common}
                    type="text"
                    inputMode={f.name === "domain" || f.name === "url" ? "url" : undefined}
                    autoComplete="off"
                    onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                  />
                );
              })}
            </motion.div>
          </AnimatePresence>

          {error ? (
            <p role="alert" className="relative mt-5 flex items-start gap-2 rounded-2xl bg-risk-high/10 p-4 text-sm text-risk-high ring-1 ring-risk-high/25">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> {error}
            </p>
          ) : null}

          <div className="relative mt-7 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-fg-dim">We store the result, never the raw text you paste.</p>
            <Button type="submit" size="lg" disabled={status === "loading"}>
              <ScanSearch className="size-5" aria-hidden />
              {status === "loading" ? "Checking" : "Run the check"}
            </Button>
          </div>

          {/* Scan overlay */}
          <AnimatePresence>
            {status === "loading" ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-10 grid place-items-center bg-ink-950/75 backdrop-blur-md"
                role="status"
                aria-live="polite"
              >
                <div className="absolute inset-x-0 top-0 h-24 animate-scan bg-gradient-to-b from-transparent via-mint/25 to-transparent" aria-hidden />
                <div className="relative flex flex-col items-center gap-5">
                  <span className="relative grid size-20 place-items-center">
                    <span className="absolute inset-0 animate-pulse-ring rounded-full border border-mint/60" />
                    <span className="absolute inset-0 animate-spin-slow rounded-full bg-[conic-gradient(from_0deg,transparent,#2FF3C5,transparent_40%)] opacity-70" />
                    <span className="relative grid size-14 place-items-center rounded-full bg-ink-900 shadow-neu">
                      <ScanSearch className="size-6 text-mint" aria-hidden />
                    </span>
                  </span>
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={scanStep}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="font-mono text-sm text-fg"
                    >
                      {SCAN_STEPS[scanStep]}
                    </motion.p>
                  </AnimatePresence>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </form>
      </div>

      {/* Result */}
      <div ref={resultRef} className="scroll-mt-28 pt-12">
        <AnimatePresence mode="wait">
          {report ? (
            <motion.div key={report.data.checkedAt} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-fg">Your result</h2>
                <div className="flex gap-2">
                  {report.id ? (
                    <ButtonLink href={`/verify/${report.id}`} variant="glass" size="sm">
                      <Link2 className="size-4" aria-hidden /> Permanent link
                    </ButtonLink>
                  ) : null}
                  <Button variant="ghost" size="sm" onClick={reset}>
                    <RotateCcw className="size-4" aria-hidden /> New check
                  </Button>
                </div>
              </div>
              <ReportView data={report.data} id={report.id} />
            </motion.div>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-4xl border border-dashed border-white/10 p-10 text-center">
              <ScanSearch className="mx-auto size-8 text-fg-dim" aria-hidden />
              <p className="mt-3 font-medium text-fg">Your report will appear here</p>
              <p className="mt-1 text-sm text-fg-dim">Pick a category, add what you know, and run the check.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
