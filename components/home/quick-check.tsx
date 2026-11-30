"use client";

import Link from "next/link";
import { useId, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ClipboardPaste,
  Link2,
  LoaderCircle,
  LockKeyhole,
  Mail,
  RotateCcw,
  ScanSearch,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { useReducedMotionSafe } from "@/components/fx/use-reduced-motion";
import { buildScannerRequest, type ScannerMode } from "@/lib/verification/scanner-input";
import type { VerificationResult } from "@/lib/verification/engine";
import { cn } from "@/lib/utils";

export const PREFILL_KEY = "tc:prefill";

/** Guess the right check type from whatever a user pasted into the legacy verify form. */
export function detectCategory(value: string): { category: string; fields: Record<string, string> } {
  const v = value.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return { category: "email", fields: { sender: v } };
  if (/^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(v) && !/\s/.test(v)) return { category: "website", fields: { url: v } };
  if (v.length > 60 || /\s.*\s.*\s.*\s/.test(v)) return { category: "message", fields: { message: v } };
  return { category: "company", fields: { company: v } };
}

const SCANNER_MODES: {
  value: ScannerMode;
  label: string;
  inputLabel: string;
  placeholder: string;
  hint: string;
  Icon: typeof Link2;
}[] = [
  {
    value: "link",
    label: "Link scanner",
    inputLabel: "Website or suspicious link",
    placeholder: "Paste a full website URL or domain",
    hint: "Checks link structure, domain signals and matching reports.",
    Icon: Link2,
  },
  {
    value: "email-message",
    label: "Email / message",
    inputLabel: "Email address or message text",
    placeholder: "Paste an email address or the message you received",
    hint: "Sender addresses, email headers and message text are supported.",
    Icon: Mail,
  },
  {
    value: "business",
    label: "Business verification",
    inputLabel: "Company name or website",
    placeholder: "Enter a company name, domain or website",
    hint: "Checks company profiles and any domain you provide.",
    Icon: Building2,
  },
];

type ScanResponse = {
  id?: string;
  result: VerificationResult;
};

type ApiErrorResponse = {
  error?: string;
  fields?: Record<string, string>;
};

function isApiError(data: unknown): data is ApiErrorResponse {
  return (
    typeof data === "object" &&
    data !== null &&
    "error" in data &&
    typeof data.error === "string" &&
    (!("fields" in data) ||
      (typeof data.fields === "object" &&
        data.fields !== null &&
        Object.values(data.fields).every((value) => typeof value === "string")))
  );
}

function isScanResponse(data: unknown): data is ScanResponse {
  if (
    typeof data !== "object" ||
    data === null ||
    !("result" in data) ||
    ("id" in data && typeof data.id !== "string")
  ) {
    return false;
  }
  const result = data.result;
  if (typeof result !== "object" || result === null) return false;
  const candidate = result as Record<string, unknown>;
  const validRiskLevel = ["low", "moderate", "high", "critical", "insufficient"].includes(
    String(candidate.riskLevel),
  );
  const validSignals =
    Array.isArray(candidate.signals) &&
    candidate.signals.every(
      (signal) =>
        typeof signal === "object" &&
        signal !== null &&
        "id" in signal &&
        typeof signal.id === "string" &&
        "label" in signal &&
        typeof signal.label === "string" &&
        "detail" in signal &&
        typeof signal.detail === "string" &&
        "weight" in signal &&
        typeof signal.weight === "number" &&
        "kind" in signal &&
        (signal.kind === "positive" || signal.kind === "negative"),
    );
  const validChecks =
    Array.isArray(candidate.checks) &&
    candidate.checks.every(
      (check) =>
        typeof check === "object" &&
        check !== null &&
        "label" in check &&
        typeof check.label === "string" &&
        "detail" in check &&
        typeof check.detail === "string",
    );
  const validSources =
    Array.isArray(candidate.sources) &&
    candidate.sources.every(
      (source) =>
        typeof source === "object" &&
        source !== null &&
        "name" in source &&
        typeof source.name === "string" &&
        "detail" in source &&
        typeof source.detail === "string" &&
        "status" in source &&
        ["available", "unavailable", "not_provided"].includes(String(source.status)),
    );
  return (
    validRiskLevel &&
    typeof candidate.riskScore === "number" &&
    typeof candidate.entity === "string" &&
    typeof candidate.summary === "string" &&
    typeof candidate.confidence === "number" &&
    typeof candidate.relatedReports === "number" &&
    typeof candidate.checkedAt === "string" &&
    validSignals &&
    validChecks &&
    validSources &&
    Array.isArray(candidate.actions) &&
    candidate.actions.every((action) => typeof action === "string")
  );
}

const RISK_STYLE: Record<
  VerificationResult["riskLevel"],
  { label: string; text: string; border: string; fill: string }
> = {
  low: { label: "Lower risk", text: "text-mint", border: "border-mint/20", fill: "bg-mint" },
  moderate: {
    label: "Moderate risk",
    text: "text-risk-moderate",
    border: "border-risk-moderate/20",
    fill: "bg-risk-moderate",
  },
  high: { label: "High risk", text: "text-risk-high", border: "border-risk-high/20", fill: "bg-risk-high" },
  critical: {
    label: "Critical risk",
    text: "text-risk-high",
    border: "border-risk-high/25",
    fill: "bg-risk-high",
  },
  insufficient: {
    label: "Not enough evidence",
    text: "text-fg-muted",
    border: "border-white/10",
    fill: "bg-white/35",
  },
};

export function QuickCheck({ className }: { className?: string }) {
  const [mode, setMode] = useState<ScannerMode>("link");
  const [values, setValues] = useState<Record<ScannerMode, string>>({
    link: "",
    "email-message": "",
    business: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "done">("idle");
  const [pastePending, setPastePending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<{ data: VerificationResult; id?: string } | null>(null);
  const reduceMotion = useReducedMotionSafe();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLElement>(null);

  const activeMode = SCANNER_MODES.find((item) => item.value === mode) ?? SCANNER_MODES[0];
  const value = values[mode];
  const busy = status === "loading" || pastePending;

  const setValue = (nextValue: string) => {
    setValues((current) => ({ ...current, [mode]: nextValue }));
    setError(null);
    setReport(null);
    setStatus("idle");
  };

  const selectMode = (nextMode: ScannerMode) => {
    if (busy || nextMode === mode) return;
    setMode(nextMode);
    setError(null);
    setReport(null);
    setStatus("idle");
  };

  const pasteFromClipboard = async () => {
    setError(null);
    if (!navigator.clipboard?.readText) {
      (mode === "email-message" ? textareaRef.current : inputRef.current)?.focus();
      setError("Clipboard access is unavailable here. Paste directly into the field instead.");
      return;
    }

    setPastePending(true);
    try {
      const pasted = await navigator.clipboard.readText();
      if (!pasted.trim()) {
        setError("Your clipboard is empty.");
        return;
      }
      const exceedsLimit = pasted.length > 4000;
      setValue(pasted.slice(0, 4000));
      if (exceedsLimit) setError("Only the first 4,000 characters were pasted.");
    } catch {
      setError("Clipboard permission was denied. Paste directly into the field instead.");
    } finally {
      setPastePending(false);
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;

    const prepared = buildScannerRequest(mode, value);
    if (!prepared.ok) {
      setError(prepared.error);
      setStatus("error");
      return;
    }

    setError(null);
    setReport(null);
    setStatus("loading");

    try {
      const response = await fetch("/api/verification", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(prepared.request),
      });
      const data: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        const apiError = isApiError(data) && typeof data.error === "string" ? data.error : null;
        const fieldError = isApiError(data) ? Object.values(data.fields ?? {})[0] : null;
        setError(
          response.status === 429
            ? "You’re checking too quickly. Wait a moment and try again."
            : apiError || fieldError || "TrustCheck couldn’t complete the analysis. Please try again.",
        );
        setStatus("error");
        return;
      }

      if (!isScanResponse(data)) {
        setError("TrustCheck returned an unexpected response. Please try again.");
        setStatus("error");
        return;
      }

      setReport({ data: data.result, id: data.id });
      setStatus("done");
      requestAnimationFrame(() =>
        resultRef.current?.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start",
        }),
      );
    } catch {
      setError("Couldn’t reach TrustCheck. Check your connection and try again.");
      setStatus("error");
    }
  };

  const reset = () => {
    setReport(null);
    setError(null);
    setStatus("idle");
  };

  return (
    <div className={cn("w-full", className)}>
      <form
        onSubmit={submit}
        className="terminal-form relative overflow-hidden text-left"
        role="search"
        aria-busy={busy}
      >
        <div
          className="pointer-events-none absolute -right-24 -top-32 size-72 rounded-full bg-teal-200/[0.09] blur-3xl"
          aria-hidden="true"
        />
        <div className="relative">
          <div className="mb-3 flex items-center justify-between gap-3 px-1 sm:mb-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-teal-100/15 bg-teal-100/[0.08] text-teal-100">
                <ScanSearch className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-fg">TrustCheck scanner</span>
                <span className="block text-xs text-fg-dim">Three focused checks. Explainable results.</span>
              </span>
            </div>
            <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.035] px-3 py-1.5 text-xs text-fg-muted">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  status === "loading"
                    ? "animate-pulse bg-teal-200"
                    : status === "error"
                      ? "bg-risk-high"
                      : "bg-teal-200/75",
                )}
                aria-hidden="true"
              />
              {status === "loading"
                ? "Analyzing"
                : pastePending
                  ? "Reading clipboard"
                : status === "done"
                  ? "Analysis ready"
                  : status === "error"
                    ? "Check failed"
                    : "Ready"}
            </span>
          </div>

          <div
            className="mb-4 grid grid-cols-3 gap-1 rounded-2xl border border-white/[0.07] bg-black/20 p-1 sm:mb-5"
            role="group"
            aria-label="Scanner mode"
          >
            {SCANNER_MODES.map(({ value: modeValue, label, Icon }) => {
              const active = mode === modeValue;
              return (
                <button
                  key={modeValue}
                  type="button"
                  onClick={() => selectMode(modeValue)}
                  disabled={busy}
                  aria-pressed={active}
                  className={cn(
                    "relative flex min-h-12 min-w-0 items-center justify-center gap-1.5 rounded-xl px-1.5 py-2 text-xs font-medium leading-tight transition-colors sm:gap-2 sm:px-3",
                    active ? "text-fg" : "text-fg-dim hover:text-fg-muted",
                    status === "loading" && "cursor-not-allowed opacity-60",
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="scanner-active-mode"
                      className="pointer-events-none absolute inset-0 rounded-xl bg-white/[0.085] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 420, damping: 34 }
                      }
                    />
                  ) : null}
                  <Icon className="relative size-4 shrink-0 text-teal-100" aria-hidden="true" />
                  <span className="relative">{label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={mode}
              initial={reduceMotion ? false : { opacity: 0, y: 7 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -5 }}
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.2, 0.75, 0.25, 1] }}
              className="rounded-2xl border border-white/[0.09] bg-ink-950/45 p-3 transition-colors focus-within:border-teal-100/35 sm:p-4"
            >
              <div className="mb-2 flex items-center justify-between gap-3">
                <label htmlFor={inputId} className="text-sm font-medium text-fg">
                  {activeMode.inputLabel}
                </label>
                <span className="font-mono text-[10px] text-fg-dim">{value.length}/4000</span>
              </div>
              {mode === "email-message" ? (
                <textarea
                  ref={textareaRef}
                  id={inputId}
                  value={value}
                  onChange={(event) => setValue(event.target.value)}
                  disabled={busy}
                  placeholder={activeMode.placeholder}
                  maxLength={4000}
                  rows={3}
                  autoComplete="off"
                  spellCheck={false}
                  aria-required="true"
                  className="min-h-20 w-full resize-y bg-transparent text-sm leading-relaxed text-fg placeholder:text-fg-dim/80 focus:outline-none disabled:opacity-60 sm:text-base"
                />
              ) : (
                <input
                  ref={inputRef}
                  id={inputId}
                  type="text"
                  inputMode={mode === "link" ? "url" : "text"}
                  value={value}
                  onChange={(event) => setValue(event.target.value)}
                  disabled={busy}
                  placeholder={activeMode.placeholder}
                  maxLength={4000}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-required="true"
                  className="h-10 w-full bg-transparent text-sm text-fg placeholder:text-fg-dim/80 focus:outline-none disabled:opacity-60 sm:text-base"
                />
              )}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
                <p className="text-left text-xs leading-relaxed text-fg-dim">{activeMode.hint}</p>
                <button
                  type="button"
                  onClick={pasteFromClipboard}
                  disabled={status === "loading"}
                  className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-teal-100 transition-colors hover:bg-teal-100/[0.08] focus-visible:outline-teal-100 disabled:opacity-50"
                  aria-label="Paste from clipboard"
                >
                  {pastePending ? (
                    <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <ClipboardPaste className="size-3.5" aria-hidden="true" />
                  )}
                  {pastePending ? "Reading…" : "Paste"}
                </button>
              </div>
            </motion.div>
          </AnimatePresence>

          {error ? (
            <p
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-xl border border-risk-high/20 bg-risk-high/[0.08] px-3.5 py-3 text-left text-sm text-risk-high"
            >
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {error}
            </p>
          ) : null}

          <div className="mt-3 flex flex-col gap-3 sm:mt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2 text-left text-xs leading-relaxed text-fg-dim">
              <LockKeyhole className="mt-0.5 size-3.5 shrink-0 text-teal-100/80" aria-hidden="true" />
              Your input stays out of URLs and browser history.
            </p>
            <motion.button
              type="submit"
              disabled={busy}
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-teal-200 px-5 text-sm font-semibold text-ink-950 shadow-[0_8px_24px_-12px_rgba(47,243,197,0.8)] transition-[background-color,box-shadow] hover:bg-teal-100 hover:shadow-[0_10px_30px_-12px_rgba(47,243,197,0.9)] focus-visible:outline-teal-100 disabled:cursor-wait disabled:opacity-80 sm:w-auto sm:min-w-52"
            >
              {status === "loading" ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                  Analyzing…
                </>
              ) : (
                <>
                  Analyze for Scams
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </>
              )}
            </motion.button>
          </div>

          <AnimatePresence>
            {status === "loading" ? (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.2 }}
                className="mt-3 overflow-hidden"
                role="status"
                aria-live="polite"
              >
                <div className="relative h-1 overflow-hidden rounded-full bg-white/[0.07]">
                  {!reduceMotion ? (
                    <motion.span
                      className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-gradient-to-r from-transparent via-teal-100 to-transparent"
                      animate={{ x: ["-100%", "300%"] }}
                      transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
                    />
                  ) : (
                    <span className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-teal-100/70" />
                  )}
                </div>
                <span className="sr-only">Analysis in progress</span>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </form>

      <AnimatePresence>
        {report ? (
          <ScanResult
            key={report.data.checkedAt}
            ref={resultRef}
            data={report.data}
            id={report.id}
            reduceMotion={reduceMotion}
            onReset={reset}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function ScanResult({
  data,
  id,
  reduceMotion,
  onReset,
  ref,
}: {
  data: VerificationResult;
  id?: string;
  reduceMotion: boolean;
  onReset: () => void;
  ref: React.Ref<HTMLElement>;
}) {
  const risk = RISK_STYLE[data.riskLevel];
  const availableSources = data.sources.filter((source) => source.status === "available");
  const unavailableSources = data.sources.filter((source) => source.status === "unavailable");
  const notProvidedSources = data.sources.filter((source) => source.status === "not_provided");

  return (
    <motion.section
      ref={ref}
      aria-label="Scam analysis result"
      aria-live="polite"
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
      transition={{ duration: reduceMotion ? 0 : 0.35 }}
      className="mt-4 scroll-mt-24 overflow-hidden rounded-[1.75rem] border border-white/[0.09] bg-ink-950/75 text-left shadow-[0_24px_70px_-40px_rgba(47,243,197,0.2)] backdrop-blur-xl"
    >
      <div className="border-b border-white/[0.07] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-fg">
            <ShieldCheck className="size-4 text-teal-100" aria-hidden="true" />
            Analysis complete
          </p>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-fg-muted transition-colors hover:bg-white/[0.06] hover:text-fg"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            New scan
          </button>
        </div>

        <div className="mt-4 grid gap-5 sm:grid-cols-[minmax(0,1fr)_150px] sm:items-center">
          <div className="min-w-0">
            <span className={cn("inline-flex rounded-full border px-3 py-1 text-xs font-semibold", risk.text, risk.border)}>
              {risk.label}
            </span>
            <h2 className="mt-3 break-words font-display text-xl font-semibold tracking-tight text-fg sm:text-2xl">
              {data.entity}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">{data.summary}</p>
            <p className="mt-2 text-xs text-fg-dim">Confidence {data.confidence}%</p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs text-fg-dim">Risk score</span>
              <span className={cn("font-mono text-lg font-semibold", risk.text)}>
                {data.riskScore}<span className="text-xs text-fg-dim"> / 100</span>
              </span>
            </div>
            <div
              className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.08]"
              aria-label={`Risk score ${data.riskScore} out of 100`}
            >
              <motion.span
                className={cn("block h-full rounded-full", risk.fill)}
                initial={reduceMotion ? false : { width: 0 }}
                animate={{ width: `${Math.min(100, Math.max(0, data.riskScore))}%` }}
                transition={{ duration: reduceMotion ? 0 : 0.55, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 p-4 sm:p-5 md:grid-cols-2">
        <section aria-labelledby="scanner-signals-title">
          <h3 id="scanner-signals-title" className="text-sm font-semibold text-fg">
            Signals found
          </h3>
          {data.signals.length ? (
            <ul className="mt-2 space-y-2">
              {data.signals.map((signal) => (
                <li
                  key={signal.id}
                  className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3"
                >
                  <span
                    className={cn(
                      "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold",
                      signal.kind === "negative" ? "bg-risk-high/10 text-risk-high" : "bg-mint/10 text-mint",
                    )}
                    aria-hidden="true"
                  >
                    {signal.kind === "negative" ? "!" : <CheckCircle2 className="size-3" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-medium text-fg">{signal.label}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-fg-dim">{signal.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3 text-xs leading-relaxed text-fg-dim">
              No specific signals were raised. Add more context for a deeper analysis.
            </p>
          )}
        </section>

        <div className="space-y-4">
          <section aria-labelledby="scanner-next-steps-title">
            <h3 id="scanner-next-steps-title" className="text-sm font-semibold text-fg">
              What to do next
            </h3>
            <ul className="mt-2 space-y-2">
              {data.actions.map((action) => (
                <li key={action} className="flex items-start gap-2 text-xs leading-relaxed text-fg-muted">
                  <ArrowUpRight className="mt-0.5 size-3.5 shrink-0 text-teal-100" aria-hidden="true" />
                  {action}
                </li>
              ))}
            </ul>
          </section>

          <details className="group rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3">
            <summary className="cursor-pointer text-xs font-medium text-fg-muted marker:text-teal-100">
              Checks and sources
            </summary>
            <ul className="mt-3 space-y-2">
              {data.checks.map((check) => (
                <li key={check.label} className="text-xs leading-relaxed text-fg-muted">
                  <span className="font-medium text-fg">{check.label}:</span> {check.detail}
                </li>
              ))}
              {availableSources.map((source) => (
                <li key={source.name} className="text-xs leading-relaxed text-fg-muted">
                  <span className="font-medium text-fg">{source.name}:</span> {source.detail}
                </li>
              ))}
              {unavailableSources.map((source) => (
                <li key={source.name} className="text-xs leading-relaxed text-fg-dim">
                  <span className="font-medium">{source.name} unavailable:</span> {source.detail}
                </li>
              ))}
              {notProvidedSources.map((source) => (
                <li key={source.name} className="text-xs leading-relaxed text-fg-dim">
                  <span className="font-medium">{source.name} not provided:</span> {source.detail}
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] px-4 py-3.5 sm:px-5">
        <p className="text-[11px] text-fg-dim">
          {data.relatedReports
            ? `${data.relatedReports} matching community report${data.relatedReports === 1 ? "" : "s"}`
            : "Treat this as a first pass, not a guarantee."}
        </p>
        {id ? (
          <Link
            href={`/verify/${encodeURIComponent(id)}`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-teal-100 transition-colors hover:bg-teal-100/[0.08]"
          >
            Open full report
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        ) : null}
      </div>
    </motion.section>
  );
}
