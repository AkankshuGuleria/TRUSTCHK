import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Building, Calendar, FileText, Globe2, MapPin, Package, Star, Users } from "lucide-react";
import { getCompany } from "@/lib/repo";
import { Monogram } from "@/components/companies/company-card";
import { CheckCompanyButton } from "@/components/companies/check-company-button";
import { SampleNotice, StatusBadge } from "@/components/ui/badges";
import { Reveal } from "@/components/fx/reveal";
import { formatDate } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { item } = await getCompany(slug).catch(() => ({ item: null }));
  return item ? { title: item.name, description: item.description.slice(0, 160) } : { title: "Company not found" };
}

function Rating({ label, value, count }: { label: string; value?: number; count: number }) {
  return (
    <div className="clay rounded-3xl p-5">
      <p className="flex items-center gap-2 text-sm text-fg-muted">
        <Users className="size-4" aria-hidden /> {label}
      </p>
      {typeof value === "number" ? (
        <>
          <p className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-4xl font-extrabold text-fg">{value.toFixed(1)}</span>
            <span className="text-sm text-fg-dim">/ 5</span>
          </p>
          <div className="mt-2 flex gap-0.5" aria-label={`${value.toFixed(1)} out of 5`}>
            {Array.from({ length: 5 }, (_, i) => (
              <Star key={i} className={i < Math.round(value) ? "size-4 fill-risk-moderate text-risk-moderate" : "size-4 text-white/15"} aria-hidden />
            ))}
          </div>
          <p className="mt-2 text-xs text-fg-dim">{count.toLocaleString("en-IN")} reviews</p>
        </>
      ) : (
        <p className="mt-3 text-sm text-fg-dim">No reviews from a connected source. This is missing data, not a clean record.</p>
      )}
    </div>
  );
}

export default async function CompanyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { item: c, mode } = await getCompany(slug);
  if (!c) notFound();

  const facts = [
    { icon: Globe2, label: "Official domain", value: c.officialDomain },
    { icon: MapPin, label: "Headquarters", value: c.headquarters },
    { icon: Calendar, label: "Founded", value: c.foundingYear ? String(c.foundingYear) : undefined },
    { icon: FileText, label: "Registration", value: c.registrationNumber ? `${c.registrationNumber}${c.registrationCountry ? ` (${c.registrationCountry})` : ""}` : undefined },
    { icon: Building, label: "Locations", value: c.locations.length ? c.locations.join(", ") : undefined },
    { icon: Package, label: "Products and services", value: c.productsServices.length ? c.productsServices.join(", ") : undefined },
  ];

  return (
    <article className="relative">
      <div className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(50%_70%_at_20%_0%,rgba(123,97,255,.3),transparent_70%),radial-gradient(40%_60%_at_85%_10%,rgba(47,243,197,.14),transparent_70%)]" aria-hidden />
      <div className="container pt-32 md:pt-40">
        <Link href="/companies" className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg">
          <ArrowLeft className="size-4" aria-hidden /> All companies
        </Link>

        <Reveal className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex items-center gap-5">
            <Monogram name={c.name} status={c.status} size={84} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={c.status} />
                <span className="text-sm text-fg-dim">{c.industry}</span>
              </div>
              <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-fg md:text-6xl">{c.name}</h1>
            </div>
          </div>
          <CheckCompanyButton name={c.name} domain={c.officialDomain} />
        </Reveal>

        <p className="mt-8 max-w-3xl text-lg leading-relaxed text-fg-muted">{c.description}</p>
        {mode === "sample" ? <SampleNotice className="mt-6">Sample profile. This organisation is fictional.</SampleNotice> : null}

        {c.status === "flagged" ? (
          <p role="note" className="mt-6 max-w-3xl rounded-2xl bg-risk-high/10 p-4 text-sm text-risk-high ring-1 ring-risk-high/25">
            This profile is flagged because of repeated, moderated community reports. Do not pay fees or share documents.
          </p>
        ) : null}

        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          <Reveal className="glass-strong rounded-4xl p-6 md:p-8 lg:col-span-7">
            <h2 className="font-display text-xl font-bold text-fg">Identity</h2>
            <dl className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt className="flex items-center gap-2 text-xs text-fg-dim">
                    <f.icon className="size-3.5" aria-hidden /> {f.label}
                  </dt>
                  <dd className="mt-1 text-[15px] text-fg">{f.value ?? <span className="text-fg-dim">Not available</span>}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            <Reveal delay={0.05}>
              <Rating label="Employee reviews" value={c.employeeRating} count={c.employeeReviewCount} />
            </Reveal>
            <Reveal delay={0.1}>
              <Rating label="Customer reviews" value={c.customerRating} count={c.customerReviewCount} />
            </Reveal>
          </div>

          <Reveal className="rounded-4xl border border-white/[0.07] bg-ink-900/70 p-6 md:p-8 lg:col-span-12">
            <h2 className="font-display text-xl font-bold text-fg">Sources</h2>
            {c.sources.length ? (
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {c.sources.map((s) => (
                  <li key={s.name} className="flex items-center justify-between rounded-2xl bg-ink-950/50 px-4 py-3 text-sm ring-1 ring-white/[0.05]">
                    <span className="text-fg">{s.name}</span>
                    <span className="text-xs text-fg-dim">Retrieved {formatDate(s.retrievedAt)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-fg-dim">No sources recorded.</p>
            )}
            <p className="mt-5 text-xs text-fg-dim">Profile updated {formatDate(c.updatedAt)}. Spotted something wrong? Use the report form to flag it.</p>
          </Reveal>
        </div>
      </div>
    </article>
  );
}
