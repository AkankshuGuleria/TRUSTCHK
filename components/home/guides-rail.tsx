"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import type { GuideRecord } from "@/lib/data/sample";
import { GuideCover } from "@/components/home/guide-cover";

/** Horizontal scroll-snap rail. Native scrolling, keyboard and touch friendly. */
export function GuidesRail({ guides }: { guides: GuideRecord[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section className="py-28 md:py-36" aria-labelledby="guides-title">
      <div className="container mb-10 flex items-end justify-between gap-6">
        <h2 id="guides-title" className="max-w-xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-fg md:text-6xl">
          Learn the tricks before they reach you.
        </h2>
        <div className="hidden gap-2 md:flex">
          <button type="button" onClick={() => scroll(-1)} className="glass grid size-12 place-items-center rounded-full text-fg hover:bg-white/10" aria-label="Previous guides">
            <ArrowLeft className="size-5" />
          </button>
          <button type="button" onClick={() => scroll(1)} className="glass grid size-12 place-items-center rounded-full text-fg hover:bg-white/10" aria-label="Next guides">
            <ArrowRight className="size-5" />
          </button>
        </div>
      </div>
      <div
        ref={rail}
        className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-4 pb-4 md:px-[max(1rem,calc((100vw_-_1360px)/2_+_1rem))]"
        tabIndex={0}
        aria-label="Guides"
      >
        {guides.map((g, i) => (
          <Link
            key={g.slug}
            href={`/guides/${g.slug}`}
            className="foil group w-[80vw] max-w-[360px] shrink-0 snap-start overflow-hidden rounded-3xl border border-white/[0.07] bg-ink-850 transition-transform duration-500 ease-out-expo hover:-translate-y-1.5"
          >
            <GuideCover index={i} label={g.category} className="h-48" />
            <div className="p-6">
              <h3 className="font-display text-xl font-bold leading-snug text-fg">{g.title}</h3>
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-fg-muted">{g.summary}</p>
              <p className="mt-5 flex items-center gap-1.5 text-xs text-fg-dim">
                <Clock className="size-3.5" aria-hidden /> {g.readTimeMinutes} min read
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
