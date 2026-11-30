import { AlertTriangle, BadgeCheck, CircleHelp, ShieldAlert, ShieldX, Database } from "lucide-react";
import { cn } from "@/lib/utils";
import { RISK_META, type RiskLevel } from "@/lib/verification/engine";
import type { CompanyStatus } from "@/lib/data/sample";

export function RiskBadge({ level, className }: { level: RiskLevel; className?: string }) {
  const meta = RISK_META[level];
  const Icon = level === "low" ? BadgeCheck : level === "moderate" ? AlertTriangle : level === "insufficient" ? CircleHelp : ShieldAlert;
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1", className)}
      style={{ color: meta.color, backgroundColor: `${meta.color}1A`, boxShadow: `inset 0 0 0 1px ${meta.color}40` }}
    >
      <Icon className="size-3.5" aria-hidden />
      {meta.label}
    </span>
  );
}

const STATUS: Record<CompanyStatus, { label: string; cls: string; Icon: typeof BadgeCheck }> = {
  verified: { label: "Verified", cls: "text-mint bg-mint/10 ring-mint/30", Icon: BadgeCheck },
  unverified: { label: "Unverified", cls: "text-fg-muted bg-white/5 ring-white/15", Icon: CircleHelp },
  disputed: { label: "Disputed", cls: "text-risk-moderate bg-risk-moderate/10 ring-risk-moderate/30", Icon: AlertTriangle },
  flagged: { label: "Flagged", cls: "text-risk-high bg-risk-high/10 ring-risk-high/30", Icon: ShieldX },
};

export function StatusBadge({ status, className }: { status: CompanyStatus; className?: string }) {
  const s = STATUS[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1", s.cls, className)}>
      <s.Icon className="size-3.5" aria-hidden />
      {s.label}
    </span>
  );
}

export function SampleNotice({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <p className={cn("inline-flex items-center gap-2 rounded-full bg-ember/10 px-3 py-1.5 text-xs text-ember-soft ring-1 ring-ember/25", className)}>
      <Database className="size-3.5 shrink-0" aria-hidden />
      {children ?? "Sample data. Connect a database to show live records."}
    </p>
  );
}
