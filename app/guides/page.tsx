import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { GuideCover } from "@/components/home/guide-cover";
import { Reveal } from "@/components/fx/reveal";
import { SampleNotice } from "@/components/ui/badges";
import { listGuides } from "@/lib/repo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Safety guides",
  description: "Short, practical guides to spotting fake internships, job offers, scholarships, certificates and phishing.",
};

export default async function GuidesPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const sp = await searchParams;
  const category = typeof sp.category === "string" ? sp.category : "";
  const all = await listGuides();
  const categories = [...new Set(all.items.map((g) => g.category))];
  const items = category ? all.items.filter((g) => g.category === category) : all.items;
  const [featured, ...rest] = items;

  return (
    <>
      <PageHeader title="Learn the patterns once. Spot them forever." accent={["patterns"]} lede="Five-minute reads that teach you what scammers count on you missing." tone="mint" />
      <section className="container" aria-label="Guides">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Filter by topic" className="flex flex-wrap gap-2">
            {["", ...categories].map((c) => (
              <Link
                key={c || "all"}
                href={c ? `/guides?category=${encodeURIComponent(c)}` : "/guides"}
                aria-current={category === c ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 text-sm transition-colors",
                  category === c ? "clay text-fg" : "text-fg-muted ring-1 ring-white/10 hover:bg-white/5 hover:text-fg",
                )}
              >
                {c || "All topics"}
              </Link>
            ))}
          </nav>
          {all.mode === "sample" ? <SampleNotice>Starter guides. Add your own in the database.</SampleNotice> : null}
        </div>

        {featured ? (
          <Reveal>
            <Link href={`/guides/${featured.slug}`} className="foil group grid overflow-hidden rounded-4xl border border-white/[0.07] bg-ink-850 md:grid-cols-2">
              <GuideCover index={0} label={featured.category} className="h-64 md:h-full md:min-h-[340px]" />
              <div className="flex flex-col justify-center p-8 md:p-12">
                <h2 className="font-display text-3xl font-bold leading-tight text-fg md:text-4xl">{featured.title}</h2>
                <p className="mt-4 text-lg leading-relaxed text-fg-muted">{featured.summary}</p>
                <p className="mt-8 flex items-center gap-4 text-sm text-fg-dim">
                  <span className="flex items-center gap-1.5">
                    <Clock className="size-4" aria-hidden /> {featured.readTimeMinutes} min read
                  </span>
                  <span className="flex items-center gap-1 text-fg group-hover:text-mint">
                    Read guide <ArrowUpRight className="size-4" aria-hidden />
                  </span>
                </p>
              </div>
            </Link>
          </Reveal>
        ) : (
          <p className="text-fg-muted">No guides in this topic yet.</p>
        )}

        {rest.length ? (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {rest.map((g, i) => (
              <Reveal key={g.slug} delay={i * 0.06} className="h-full">
                <Link href={`/guides/${g.slug}`} className="foil group flex h-full flex-col overflow-hidden rounded-3xl border border-white/[0.07] bg-ink-850 transition-transform duration-500 ease-out-expo hover:-translate-y-1">
                  <GuideCover index={i + 1} label={g.category} className="h-36" />
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-lg font-bold leading-snug text-fg">{g.title}</h3>
                    <p className="mt-2 line-clamp-3 text-sm text-fg-muted">{g.summary}</p>
                    <p className="mt-auto flex items-center gap-1.5 pt-4 text-xs text-fg-dim">
                      <Clock className="size-3.5" aria-hidden /> {g.readTimeMinutes} min read
                    </p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        ) : null}
      </section>
    </>
  );
}
