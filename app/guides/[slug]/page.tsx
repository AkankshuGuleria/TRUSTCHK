import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, ScanSearch } from "lucide-react";
import { getGuide, listGuides } from "@/lib/repo";
import { GuideCover } from "@/components/home/guide-cover";
import { ButtonLink } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const g = await getGuide(slug).catch(() => null);
  return g ? { title: g.title, description: g.summary } : { title: "Guide not found" };
}

/** Guide content is rendered as plain text nodes only. No HTML from the database ever reaches the DOM. */
export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = await getGuide(slug);
  if (!guide) notFound();
  const others = (await listGuides().catch(() => ({ items: [] }))).items.filter((g) => g.slug !== guide.slug).slice(0, 3);

  return (
    <article>
      <header className="relative isolate overflow-hidden">
        <GuideCover index={guide.slug.length} label={guide.category} className="absolute inset-0 -z-10 h-full opacity-50" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink-950/40 via-ink-950/70 to-ink-950" aria-hidden />
        <div className="container max-w-3xl pb-14 pt-36 md:pt-44">
          <Link href="/guides" className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg">
            <ArrowLeft className="size-4" aria-hidden /> All guides
          </Link>
          <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-fg md:text-6xl">{guide.title}</h1>
          <p className="mt-5 text-xl leading-relaxed text-fg-muted">{guide.summary}</p>
          <p className="mt-6 flex items-center gap-4 text-sm text-fg-dim">
            <span className="flex items-center gap-1.5">
              <Clock className="size-4" aria-hidden /> {guide.readTimeMinutes} min read
            </span>
            <span>Updated {formatDate(guide.updatedAt)}</span>
          </p>
        </div>
      </header>

      <div className="container max-w-3xl">
        {guide.sections.map((s) => (
          <section key={s.heading} className="mt-12 first:mt-4">
            <h2 className="font-display text-2xl font-bold text-fg md:text-3xl">{s.heading}</h2>
            {s.body.map((p, i) => (
              <p key={i} className="mt-4 whitespace-pre-line text-lg leading-relaxed text-fg-muted">
                {p}
              </p>
            ))}
            {s.checklist?.length ? (
              <ul className="clay mt-6 flex flex-col gap-3 rounded-3xl p-6">
                {s.checklist.map((c) => (
                  <li key={c} className="flex items-start gap-3 text-fg">
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-mint" aria-hidden /> {c}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        <aside className="glass-strong mt-16 flex flex-col items-start gap-4 rounded-4xl p-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-display text-xl font-bold text-fg">Got something suspicious right now?</p>
            <p className="mt-1 text-sm text-fg-muted">Paste it into the checker for an instant, explained result.</p>
          </div>
          <ButtonLink href="/verify">
            <ScanSearch className="size-4" aria-hidden /> Run a check
          </ButtonLink>
        </aside>

        {others.length ? (
          <nav aria-label="More guides" className="mt-16">
            <h2 className="font-display text-xl font-bold text-fg">Keep reading</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-3">
              {others.map((g) => (
                <li key={g.slug}>
                  <Link href={`/guides/${g.slug}`} className="block h-full rounded-3xl border border-white/[0.07] bg-ink-850 p-5 transition-colors hover:border-white/15">
                    <p className="text-xs text-fg-dim">{g.category}</p>
                    <p className="mt-1 font-medium leading-snug text-fg">{g.title}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
    </article>
  );
}
