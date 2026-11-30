"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Siren } from "lucide-react";
import { NumberTicker } from "@/components/fx/interactive";
import { Reveal } from "@/components/fx/reveal";
import { relativeTime } from "@/lib/utils";
import type { ScamRecord } from "@/lib/data/sample";
import { scamTypeLabel } from "@/lib/data/sample";
import { useReducedMotionSafe } from "@/components/fx/use-reduced-motion";

/**
 * Intelligence — SceneGate (globe) replaced with a plain gradient placeholder.
 * Globe will be restored once Three.js is re-enabled.
 */
function GlobePlaceholder() {
  return (
    <div className="grid h-full place-items-center" aria-hidden>
      <div className="size-[min(80vw,520px)] rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(76,183,174,.35),rgba(8,17,18,1)_60%)] shadow-[0_0_120px_rgba(76,183,174,.2)]" />
    </div>
  );
}

export function Intelligence({ reports, stats }: { reports: ScamRecord[]; stats: { signals: number; categories: number; reports: number } }) {
  const reduce = useReducedMotionSafe();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduce || reports.length < 2) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % reports.length), 3800);
    return () => window.clearInterval(id);
  }, [reduce, reports.length]);

  const visible = reports.length ? [0, 1, 2].map((o) => reports[(index + o) % reports.length]) : [];

  return (
    <section className="relative overflow-hidden py-28 md:py-36" aria-labelledby="intel-title">
      <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_70%_50%,rgba(76,183,174,.1),transparent_70%)]" aria-hidden />
      <div className="container relative grid items-center gap-10 lg:grid-cols-2">
        <div className="relative z-10">
          <p className="label-mono mb-5 flex items-center gap-2 text-ember-soft">
            <Siren className="size-4" aria-hidden /> Live intelligence
          </p>
          <h2 id="intel-title" className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-fg md:text-6xl">
            Scam patterns, mapped as they surface.
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-fg-muted">
            Every moderated report sharpens the engine. A domain reported once is flagged for everyone who checks it next.
          </p>

          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4">
            {[
              { label: "Named signals", value: stats.signals },
              { label: "Check types", value: stats.categories },
              { label: "Reports on file", value: stats.reports },
            ].map((s) => (
              <div key={s.label} className="clay rounded-3xl p-4">
                <dt className="text-xs text-fg-dim">{s.label}</dt>
                <dd className="mt-1 font-display text-3xl font-extrabold text-fg">
                  <NumberTicker value={s.value} />
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative h-[460px] md:h-[600px]">
          <GlobePlaceholder />

          {/* Live report feed floating over the placeholder */}
          <div className="absolute bottom-0 left-0 right-0 flex flex-col gap-3 md:left-8 md:right-auto md:w-[22rem]" aria-live="polite">
            <AnimatePresence initial={false} mode="popLayout">
              {visible.map((r, i) => (
                <motion.div
                  layout
                  key={`${r.id}-${index}-${i}`}
                  initial={{ opacity: 0, y: 30, scale: 0.95 }}
                  animate={{ opacity: 1 - i * 0.28, y: 0, scale: 1 - i * 0.03 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 260, damping: 30 }}
                >
                  <Link href="/scams" className="glass-strong block rounded-2xl p-4 transition-colors hover:bg-white/[0.06]">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-ember-soft">{scamTypeLabel(r.scamType)}</span>
                      <span className="text-xs text-fg-dim">{relativeTime(r.createdAt)}</span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-sm text-fg">{r.title}</p>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
      <Reveal className="container relative mt-6">
        <Link href="/scams" className="group inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg">
          Browse the scam database
          <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </Reveal>
    </section>
  );
}
