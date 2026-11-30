import type { Metadata } from "next";
import Link from "next/link";
import { Search, SearchX } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { CompanyCard } from "@/components/companies/company-card";
import { SampleNotice } from "@/components/ui/badges";
import { Reveal } from "@/components/fx/reveal";
import { listCompanies } from "@/lib/repo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Company profiles",
  description: "Search company profiles with source-attributed identity, domain and reputation data.",
};

const STATUSES = [
  { value: "", label: "All" },
  { value: "verified", label: "Verified" },
  { value: "unverified", label: "Unverified" },
  { value: "disputed", label: "Disputed" },
  { value: "flagged", label: "Flagged" },
];

type SP = Promise<{ q?: string; status?: string; industry?: string }>;

export default async function CompaniesPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const status = typeof sp.status === "string" ? sp.status : "";
  const { items, mode } = await listCompanies({ q, status });

  const href = (next: Record<string, string>) => {
    const p = new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { status } : {}), ...next });
    for (const [k, v] of [...p.entries()]) if (!v) p.delete(k);
    const s = p.toString();
    return s ? `/companies?${s}` : "/companies";
  };

  return (
    <>
      <PageHeader
        title="Know who you are dealing with."
        accent={["who"]}
        lede="Profiles with official domains, registration details and moderated community signals. Every claim names its source."
        tone="plasma"
      >
        <form action="/companies" method="get" role="search" className="glass-strong flex max-w-xl items-center gap-2 rounded-full p-1.5">
          <label htmlFor="company-search" className="sr-only">
            Search companies
          </label>
          <Search className="ml-3 size-5 shrink-0 text-fg-dim" aria-hidden />
          <input
            id="company-search"
            name="q"
            defaultValue={q}
            maxLength={80}
            placeholder="Search by name"
            className="h-11 min-w-0 flex-1 bg-transparent text-fg placeholder:text-fg-dim focus:outline-none"
          />
          {status ? <input type="hidden" name="status" value={status} /> : null}
          <button type="submit" className="h-11 rounded-full bg-white/10 px-5 text-sm font-medium text-fg transition-colors hover:bg-white/15">
            Search
          </button>
        </form>
      </PageHeader>

      <section className="container" aria-label="Results">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <Link
                key={s.value || "all"}
                href={href({ status: s.value })}
                aria-current={status === s.value ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 text-sm transition-colors",
                  status === s.value ? "clay text-fg" : "text-fg-muted ring-1 ring-white/10 hover:bg-white/5 hover:text-fg",
                )}
              >
                {s.label}
              </Link>
            ))}
          </nav>
          {mode === "sample" ? <SampleNotice /> : null}
        </div>

        <p className="mb-5 text-sm text-fg-dim" aria-live="polite">
          {items.length} {items.length === 1 ? "company" : "companies"}
          {q ? ` matching "${q}"` : ""}
        </p>

        {items.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((c, i) => (
              <Reveal key={c.slug} delay={(i % 3) * 0.06} className="h-full">
                <CompanyCard company={c} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="rounded-4xl border border-dashed border-white/10 p-12 text-center">
            <SearchX className="mx-auto size-8 text-fg-dim" aria-hidden />
            <p className="mt-3 font-medium text-fg">No companies found</p>
            <p className="mt-1 text-sm text-fg-dim">No profile does not mean a company is fake. Run a check for a live analysis.</p>
            <Link href="/verify?category=company" className="mt-5 inline-flex rounded-full bg-white/10 px-5 py-2.5 text-sm text-fg hover:bg-white/15">
              Run a company check
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
