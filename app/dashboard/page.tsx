import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, Flag, ScanSearch, ShieldCheck } from "lucide-react";
import { getSession, isStaff } from "@/lib/auth/session";
import { connectDB } from "@/lib/db";
import { isDbConfigured } from "@/lib/env";
import { PageHeader } from "@/components/layout/page-header";
import { RiskBadge } from "@/components/ui/badges";
import { ButtonLink } from "@/components/ui/button";
import { SignOutButton } from "@/components/forms/sign-out-button";
import { getCategory } from "@/lib/data/categories";
import { scamTypeLabel } from "@/lib/data/sample";
import type { RiskLevel } from "@/lib/verification/engine";
import { relativeTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };
export const dynamic = "force-dynamic";

const REPORT_STATUS: Record<string, string> = {
  pending: "text-risk-moderate bg-risk-moderate/10 ring-risk-moderate/25",
  approved: "text-mint bg-mint/10 ring-mint/25",
  rejected: "text-fg-muted bg-white/5 ring-white/10",
};

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login?callbackUrl=/dashboard");

  let checks: { id: string; entity: string; category: string; riskLevel: RiskLevel; riskScore: number; createdAt: string }[] = [];
  let reports: { id: string; title: string; scamType: string; status: string; createdAt: string }[] = [];

  if (isDbConfigured()) {
    await connectDB();
    const [{ Verification }, { ScamReport }] = await Promise.all([import("@/models/Verification"), import("@/models/ScamReport")]);
    const [v, r] = await Promise.all([
      Verification.find({ user: session.user.id }).select("entity category riskLevel riskScore createdAt").sort({ createdAt: -1 }).limit(20).lean(),
      ScamReport.find({ reporterUser: session.user.id }).select("title scamType status createdAt").sort({ createdAt: -1 }).limit(20).lean(),
    ]);
    checks = v.map((d) => ({ id: String(d._id), entity: d.entity, category: d.category, riskLevel: d.riskLevel as RiskLevel, riskScore: d.riskScore, createdAt: new Date((d as { createdAt?: Date }).createdAt ?? 0).toISOString() }));
    reports = r.map((d) => ({ id: String(d._id), title: d.title, scamType: d.scamType, status: d.status, createdAt: new Date((d as { createdAt?: Date }).createdAt ?? 0).toISOString() }));
  }

  const risky = checks.filter((c) => c.riskLevel === "high" || c.riskLevel === "critical").length;

  return (
    <>
      <PageHeader title={`Hello, ${session.user.name?.split(" ")[0] ?? "there"}.`} lede="Your checks and reports in one place." tone="mint">
        <div className="flex flex-wrap gap-2">
          <ButtonLink href="/verify">
            <ScanSearch className="size-4" aria-hidden /> Run a check
          </ButtonLink>
          {isStaff(session.user.role) ? (
            <ButtonLink href="/admin" variant="glass">
              <ShieldCheck className="size-4" aria-hidden /> Moderation
            </ButtonLink>
          ) : null}
          <SignOutButton />
        </div>
      </PageHeader>

      <div className="container">
        <dl className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Checks saved", value: checks.length },
            { label: "High-risk results", value: risky },
            { label: "Reports submitted", value: reports.length },
          ].map((s) => (
            <div key={s.label} className="clay rounded-3xl p-6">
              <dt className="text-sm text-fg-muted">{s.label}</dt>
              <dd className="mt-2 font-display text-4xl font-extrabold text-fg">{s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <section className="glass-strong rounded-4xl p-6 md:p-7" aria-labelledby="checks-h">
            <h2 id="checks-h" className="font-display text-xl font-bold text-fg">
              Recent checks
            </h2>
            {checks.length ? (
              <ul className="mt-5 flex flex-col gap-2">
                {checks.map((c) => (
                  <li key={c.id}>
                    <Link href={`/verify/${c.id}`} className="flex items-center justify-between gap-3 rounded-2xl bg-ink-950/50 p-4 ring-1 ring-white/[0.05] transition-colors hover:bg-ink-950/80">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-fg">{c.entity}</p>
                        <p className="text-xs text-fg-dim">
                          {getCategory(c.category).label}, {relativeTime(c.createdAt)}
                        </p>
                      </div>
                      <RiskBadge level={c.riskLevel} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-fg-muted">Checks you run while signed in are saved here.</p>
            )}
          </section>

          <section className="glass-strong rounded-4xl p-6 md:p-7" aria-labelledby="reports-h">
            <div className="flex items-center justify-between">
              <h2 id="reports-h" className="font-display text-xl font-bold text-fg">
                Your reports
              </h2>
              <Link href="/report" className="inline-flex items-center gap-1 text-sm text-fg-muted hover:text-fg">
                <Flag className="size-4" aria-hidden /> New <ArrowUpRight className="size-3.5" aria-hidden />
              </Link>
            </div>
            {reports.length ? (
              <ul className="mt-5 flex flex-col gap-2">
                {reports.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 rounded-2xl bg-ink-950/50 p-4 ring-1 ring-white/[0.05]">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-fg">{r.title}</p>
                      <p className="text-xs text-fg-dim">
                        {scamTypeLabel(r.scamType)}, {relativeTime(r.createdAt)}
                      </p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ring-1 ${REPORT_STATUS[r.status] ?? REPORT_STATUS.rejected}`}>{r.status}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-fg-muted">Reports you submit while signed in appear here with their moderation status.</p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
