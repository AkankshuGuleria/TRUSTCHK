import Link from "next/link";
import { ArrowUpRight, Globe2, MapPin, Star } from "lucide-react";
import type { CompanyRecord } from "@/lib/data/sample";
import { StatusBadge } from "@/components/ui/badges";
import { TiltCard } from "@/components/fx/interactive";

const MONO_BG: Record<string, string> = {
  verified: "linear-gradient(135deg,#2FF3C5,#7B61FF)",
  unverified: "linear-gradient(135deg,#3D3953,#22202F)",
  disputed: "linear-gradient(135deg,#FFB547,#FF6A3D)",
  flagged: "linear-gradient(135deg,#FF5470,#FF2D55)",
};

export function Monogram({ name, status, size = 48 }: { name: string; status: string; size?: number }) {
  const initials = name
    .replace(/&/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  return (
    <span
      className="grid shrink-0 place-items-center rounded-2xl font-display font-extrabold text-ink-950 shadow-clay-sm"
      style={{ width: size, height: size, background: MONO_BG[status] ?? MONO_BG.unverified, fontSize: size * 0.36 }}
      aria-hidden
    >
      {initials}
    </span>
  );
}

export function CompanyCard({ company }: { company: CompanyRecord }) {
  return (
    <TiltCard max={7} className="group h-full">
      <Link
        href={`/companies/${company.slug}`}
        className="foil flex h-full flex-col rounded-3xl border border-white/[0.07] bg-ink-850 p-6 transition-colors duration-500 hover:border-white/15"
      >
        <div className="flex items-start justify-between gap-3">
          <Monogram name={company.name} status={company.status} />
          <StatusBadge status={company.status} />
        </div>
        <h3 className="mt-5 font-display text-xl font-bold text-fg">{company.name}</h3>
        <p className="mt-1 text-sm text-fg-dim">{company.industry}</p>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-fg-muted">{company.description}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-6 text-xs text-fg-muted">
          {company.officialDomain ? (
            <span className="inline-flex items-center gap-1.5">
              <Globe2 className="size-3.5" aria-hidden /> {company.officialDomain}
            </span>
          ) : null}
          {company.headquarters ? (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5" aria-hidden /> {company.headquarters}
            </span>
          ) : null}
          {typeof company.employeeRating === "number" ? (
            <span className="inline-flex items-center gap-1.5">
              <Star className="size-3.5 fill-risk-moderate text-risk-moderate" aria-hidden /> {company.employeeRating.toFixed(1)} employees
            </span>
          ) : null}
          <ArrowUpRight className="ml-auto size-4 text-fg-dim transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
        </div>
      </Link>
    </TiltCard>
  );
}
