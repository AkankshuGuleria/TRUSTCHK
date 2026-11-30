import type { Metadata } from "next";
import Link from "next/link";
import { Banknote, Flag, Globe2, Search, SearchX } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { SampleNotice } from "@/components/ui/badges";
import { SpotlightCard } from "@/components/fx/interactive";
import { Reveal } from "@/components/fx/reveal";
import { ButtonLink } from "@/components/ui/button";
import { listScams } from "@/lib/repo";
import { SCAM_TYPES, scamTypeLabel } from "@/lib/data/sample";
import { cn, relativeTime } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Scam database",
  description: "Moderated community reports of fake jobs, internships, scholarships, certificates and phishing.",
};

const TYPE_COLOR: Record<string, string> = {
  fake_job: "rgba(255,106,61,.2)",
  fake_internship: "rgba(47,243,197,.18)",
  fake_scholarship: "rgba(123,97,255,.22)",
  impersonation: "rgba(255,84,112,.2)",
  phishing: "rgba(255,181,71,.18)",
};

type SP = Promise<{ q?: string; type?: string }>;

export default async function ScamsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const type = typeof sp.type === "string" ? sp.type : "";
  const { items, mode } = await listScams({ q, type, limit: 60 });

  const href = (t: string) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (t) p.set("type", t);
    const s = p.toString();
    return s ? `/scams?${s}` : "/scams";
  };

  return (
    <>
      <PageHeader
        title="Scams others caught first."
        accent={["caught"]}
        lede="Community reports, reviewed by moderators before they appear. Reports are allegations, not legal findings."
        tone="ember"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <form action="/scams" method="get" role="search" className="glass-strong flex w-full max-w-xl items-center gap-2 rounded-full p-1.5">
            <label htmlFor="scam-search" className="sr-only">
              Search reports
            </label>
            <Search className="ml-3 size-5 shrink-0 text-fg-dim" aria-hidden />
            <input
              id="scam-search"
              name="q"
              defaultValue={q}
              maxLength={80}
              placeholder="Organisation, domain or keyword"
              className="h-11 min-w-0 flex-1 bg-transparent text-fg placeholder:text-fg-dim focus:outline-none"
            />
            {type ? <input type="hidden" name="type" value={type} /> : null}
            <button type="submit" className="h-11 rounded-full bg-white/10 px-5 text-sm font-medium text-fg hover:bg-white/15">
              Search
            </button>
          </form>
          <ButtonLink href="/report" variant="glass">
            <Flag className="size-4" aria-hidden /> Report a scam
          </ButtonLink>
        </div>
      </PageHeader>

      <section className="container" aria-label="Reports">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Filter by type" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
            {[{ value: "", label: "All types" }, ...SCAM_TYPES].map((t) => (
              <Link
                key={t.value || "all"}
                href={href(t.value)}
                aria-current={type === t.value ? "page" : undefined}
                className={cn(
                  "shrink-0 rounded-full px-4 py-2 text-sm transition-colors",
                  type === t.value ? "clay text-fg" : "text-fg-muted ring-1 ring-white/10 hover:bg-white/5 hover:text-fg",
                )}
              >
                {t.label}
              </Link>
            ))}
          </nav>
          {mode === "sample" ? <SampleNotice /> : null}
        </div>

        {items.length ? (
          <div className="columns-1 gap-5 md:columns-2 xl:columns-3">
            {items.map((r, i) => (
              <Reveal key={r.id} delay={(i % 3) * 0.05} className="mb-5 break-inside-avoid">
                <SpotlightCard color={TYPE_COLOR[r.scamType] ?? "rgba(123,97,255,.18)"} className="p-6">
                  <article>
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-ember/10 px-3 py-1 text-xs font-medium text-ember-soft ring-1 ring-ember/25">{scamTypeLabel(r.scamType)}</span>
                      <time dateTime={r.createdAt} className="text-xs text-fg-dim">
                        {relativeTime(r.createdAt)}
                      </time>
                    </div>
                    <h2 className="mt-4 font-display text-lg font-bold leading-snug text-fg">{r.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-fg-muted">{r.description}</p>
                    <dl className="mt-5 flex flex-col gap-2 text-xs">
                      {r.organisation ? (
                        <div className="flex gap-2">
                          <dt className="text-fg-dim">Named organisation:</dt>
                          <dd className="text-fg">{r.organisation}</dd>
                        </div>
                      ) : null}
                      {r.domain ? (
                        <div className="flex items-center gap-2">
                          <dt className="sr-only">Domain</dt>
                          <Globe2 className="size-3.5 text-fg-dim" aria-hidden />
                          <dd className="font-mono text-risk-high">{r.domain}</dd>
                        </div>
                      ) : null}
                      {r.paymentDemand ? (
                        <div className="flex items-center gap-2">
                          <dt className="sr-only">Payment demanded</dt>
                          <Banknote className="size-3.5 text-fg-dim" aria-hidden />
                          <dd className="text-fg-muted">Asked for {r.paymentDemand}</dd>
                        </div>
                      ) : null}
                    </dl>
                  </article>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="rounded-4xl border border-dashed border-white/10 p-12 text-center">
            <SearchX className="mx-auto size-8 text-fg-dim" aria-hidden />
            <p className="mt-3 font-medium text-fg">No reports match</p>
            <p className="mt-1 text-sm text-fg-dim">No reports is not proof of safety. Run a check for a live analysis.</p>
          </div>
        )}
      </section>
    </>
  );
}
