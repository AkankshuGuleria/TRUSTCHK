"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  CheckCircle2,
  CircleDashed,
  CircleSlash,
  Flag,
  Minus,
  Plus,
  ShieldCheck,
  TriangleAlert,
  XCircle,
} from "lucide-react";
import type { CheckStatus, VerificationResult } from "@/lib/verification/engine";
import { RISK_META } from "@/lib/verification/engine";
import { RiskGauge } from "@/components/verify/risk-gauge";
import { RiskBadge } from "@/components/ui/badges";
import { ButtonLink } from "@/components/ui/button";
import { getCategory } from "@/lib/data/categories";
import { cn } from "@/lib/utils";

export type ReportData = Omit<VerificationResult, "matchedReports" | "matchedCompany"> &
  Partial<Pick<VerificationResult, "matchedReports" | "matchedCompany">>;

const CHECK_ICON: Record<CheckStatus, { Icon: typeof CheckCircle2; cls: string; label: string }> = {
  pass: { Icon: CheckCircle2, cls: "text-mint", label: "Pass" },
  warn: { Icon: TriangleAlert, cls: "text-risk-moderate", label: "Caution" },
  fail: { Icon: XCircle, cls: "text-risk-high", label: "Risk" },
  unknown: { Icon: CircleDashed, cls: "text-fg-dim", label: "Unknown" },
};

const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const } },
};

/** Full, explainable verification report. Shared by the live result and the saved-result page. */
export function ReportView({ data, id }: { data: ReportData; id?: string }) {
  const meta = RISK_META[data.riskLevel];
  const negatives = data.signals.filter((s) => s.kind === "negative");
  const positives = data.signals.filter((s) => s.kind === "positive");

  return (
    <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.07 } } }} className="grid gap-5 lg:grid-cols-12">
      {/* Verdict */}
      <motion.section
        variants={item}
        className="glass-strong relative overflow-hidden rounded-4xl p-6 md:p-8 lg:col-span-12"
        aria-labelledby="verdict-title"
      >
        <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full blur-3xl" style={{ background: meta.color, opacity: 0.18 }} aria-hidden />
        <div className="relative grid items-center gap-8 md:grid-cols-[auto_1fr]">
          <RiskGauge score={data.riskScore} level={data.riskLevel} className="mx-auto" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <RiskBadge level={data.riskLevel} />
              <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-fg-muted ring-1 ring-white/10">{getCategory(data.category).label}</span>
              <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-fg-muted ring-1 ring-white/10">Heuristic coverage {data.confidence}%</span>
            </div>
            <h2 id="verdict-title" className="mt-4 font-display text-3xl font-bold text-fg [overflow-wrap:anywhere] md:text-4xl">
              {data.entity}
            </h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-fg-muted">{data.summary}</p>
            <p className="mt-4 text-xs text-fg-dim">
              Checked {new Date(data.checkedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
              {id ? ` · Reference ${id.slice(-8)}` : ""}
            </p>
          </div>
        </div>
      </motion.section>

      {data.research ? <section className="evidence-panel lg:col-span-12" aria-labelledby="evidence-title">
        <div className="flex flex-wrap items-center justify-between gap-3"><h3 id="evidence-title" className="text-2xl font-semibold">Public evidence</h3><span className="font-mono text-sm text-fg-muted">{data.research.status === "complete" ? "Search complete" : data.research.status === "partial" ? "Partial coverage" : "Not verified"}</span></div>
        <p className="mt-3 max-w-3xl leading-relaxed text-fg-muted">{data.research.conclusion}</p>
        <ul className="my-5 flex flex-wrap gap-3">{data.research.coverage.map(c => <li key={c.name} className="rounded border border-white/15 px-3 py-2 text-sm">{c.name}: {c.status === "searched" ? `${c.count} results` : c.status}</li>)}</ul>
        <ol className="divide-y divide-white/10">{data.research.evidence.map((e, i) => <li key={e.url} className="py-5">
          <p className="mb-2 text-sm text-fg-dim">Source {i + 1} / {e.kind} / {e.relevance === "name" ? "Name match only; confirm identity" : "Domain reference"}</p>
          <a href={e.url} target="_blank" rel="noopener noreferrer" className="text-lg font-medium text-mint underline decoration-mint/30 underline-offset-4">{e.title}</a>
          <p className="mt-2 break-all font-mono text-xs text-fg-dim">{e.url}</p>
          <p className="mt-3 max-w-3xl leading-relaxed text-fg-muted">{e.excerpt || "No search excerpt available. Open the original source."}</p>
          <p className="mt-2 text-xs text-fg-dim">Search excerpt, not independently verified. Retrieved {new Date(e.retrievedAt).toLocaleString("en-GB")}</p>
        </li>)}</ol>
      </section> : null}

      {/* Signals */}
      <motion.section variants={item} className="clay rounded-4xl p-6 md:p-7 lg:col-span-7" aria-labelledby="signals-title">
        <h3 id="signals-title" className="font-display text-xl font-bold text-fg">
          Why this score
        </h3>
        <p className="mt-1 text-sm text-fg-dim">Starts from a neutral baseline. Each signal adds or removes points.</p>
        <ul className="mt-5 flex flex-col gap-2.5">
          {[...negatives, ...positives].map((s) => (
            <li key={s.id} className="rounded-2xl bg-ink-950/50 p-4 ring-1 ring-white/[0.05]">
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "mt-0.5 grid size-7 shrink-0 place-items-center rounded-full",
                    s.kind === "negative" ? "bg-risk-high/15 text-risk-high" : "bg-mint/15 text-mint",
                  )}
                  aria-hidden
                >
                  {s.kind === "negative" ? <Plus className="size-3.5" /> : <Minus className="size-3.5" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-medium text-fg">{s.label}</p>
                    <span className={cn("font-mono text-sm font-semibold", s.kind === "negative" ? "text-risk-high" : "text-mint")}>
                      {s.weight > 0 ? `+${s.weight}` : s.weight}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-fg-muted">{s.detail}</p>
                </div>
              </div>
            </li>
          ))}
          {data.signals.length === 0 ? (
            <li className="rounded-2xl bg-ink-950/50 p-5 text-sm text-fg-muted ring-1 ring-white/[0.05]">
              No signals were raised. Add more detail, like a link or the message text, for a deeper check.
            </li>
          ) : null}
        </ul>
      </motion.section>

      <div className="flex flex-col gap-5 lg:col-span-5">
        {/* Checks */}
        <motion.section variants={item} className="clay rounded-4xl p-6 md:p-7" aria-labelledby="checks-title">
          <h3 id="checks-title" className="font-display text-xl font-bold text-fg">
            Checks
          </h3>
          <ul className="mt-4 grid grid-cols-2 gap-2.5">
            {data.checks.map((c) => {
              const s = CHECK_ICON[c.status as CheckStatus] ?? CHECK_ICON.unknown;
              return (
                <li key={c.label} className="rounded-2xl bg-ink-950/50 p-4 ring-1 ring-white/[0.05]">
                  <s.Icon className={cn("size-5", s.cls)} aria-hidden />
                  <p className="mt-2 text-sm font-medium text-fg">{c.label}</p>
                  <p className="mt-0.5 text-xs leading-snug text-fg-dim">
                    <span className="sr-only">{s.label}: </span>
                    {c.detail}
                  </p>
                </li>
              );
            })}
          </ul>
        </motion.section>

        {/* Actions */}
        <motion.section variants={item} className="glass rounded-4xl p-6 md:p-7" aria-labelledby="actions-title">
          <h3 id="actions-title" className="flex items-center gap-2 font-display text-xl font-bold text-fg">
            <ShieldCheck className="size-5 text-mint" aria-hidden /> What to do next
          </h3>
          <ol className="mt-4 flex flex-col gap-2.5">
            {data.actions.map((a, i) => (
              <li key={a} className="flex gap-3 text-[15px] leading-relaxed text-fg-muted">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-tri-mix font-mono text-xs font-bold text-ink-950">{i + 1}</span>
                {a}
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-2">
            <ButtonLink href="/report" size="sm" variant={data.riskLevel === "high" || data.riskLevel === "critical" ? "primary" : "glass"}>
              <Flag className="size-4" aria-hidden /> Report a scam
            </ButtonLink>
            <ButtonLink href="/scams" size="sm" variant="ghost">
              Scam database <ArrowUpRight className="size-4" aria-hidden />
            </ButtonLink>
          </div>
        </motion.section>
      </div>

      {/* Sources */}
      <motion.section variants={item} className="rounded-4xl border border-white/[0.07] bg-ink-900/70 p-6 md:p-7 lg:col-span-12" aria-labelledby="sources-title">
        <h3 id="sources-title" className="font-display text-xl font-bold text-fg">
          Sources used
        </h3>
        <p className="mt-1 text-sm text-fg-dim">Unavailable sources are shown honestly. They never count as a clean record.</p>
        <ul className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {data.sources.map((s) => (
            <li key={s.name} className="flex items-start gap-3 rounded-2xl bg-ink-950/50 p-4 ring-1 ring-white/[0.05]">
              {s.status === "available" ? (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-mint" aria-hidden />
              ) : s.status === "unavailable" ? (
                <CircleSlash className="mt-0.5 size-4 shrink-0 text-fg-dim" aria-hidden />
              ) : (
                <CircleDashed className="mt-0.5 size-4 shrink-0 text-fg-dim" aria-hidden />
              )}
              <div>
                <p className="text-sm font-medium text-fg">{s.name}</p>
                <p className="text-xs text-fg-dim">{s.detail}</p>
              </div>
            </li>
          ))}
        </ul>
        {data.matchedReports?.length || data.matchedCompany ? (
          <div className="mt-5 flex flex-wrap gap-2">
            {data.matchedCompany ? (
              <Link href={`/companies/${data.matchedCompany.slug}`} className="inline-flex items-center gap-1.5 rounded-full bg-plasma/15 px-3 py-1.5 text-sm text-plasma-soft ring-1 ring-plasma/30 hover:bg-plasma/25">
                {data.matchedCompany.name} profile <ArrowUpRight className="size-3.5" aria-hidden />
              </Link>
            ) : null}
            {data.matchedReports?.slice(0, 3).map((r) => (
              <Link key={r.id} href="/scams" className="inline-flex items-center gap-1.5 rounded-full bg-risk-high/10 px-3 py-1.5 text-sm text-risk-high ring-1 ring-risk-high/25 hover:bg-risk-high/20">
                {r.title} <ArrowUpRight className="size-3.5" aria-hidden />
              </Link>
            ))}
          </div>
        ) : null}
      </motion.section>
    </motion.div>
  );
}
