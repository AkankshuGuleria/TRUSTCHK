"use client";

import { useReducedMotionSafe } from "@/components/fx/use-reduced-motion";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, ShieldAlert, Globe2, BadgeCheck } from "lucide-react";
import { RevealWords } from "@/components/fx/reveal";
import { QuickCheck } from "@/components/home/quick-check";

const EASE = [0.16, 1, 0.3, 1] as const;

const CHIPS = [
  { icon: ShieldAlert, label: "Upfront fee demanded", value: "+30", color: "text-risk-high", pos: "left-[4%] top-[24%]", delay: 1.1 },
  { icon: Globe2, label: "High-abuse domain", value: "+12", color: "text-risk-moderate", pos: "right-[6%] top-[14%]", delay: 1.3 },
  { icon: BadgeCheck, label: "Matches verified profile", value: "-18", color: "text-mint", pos: "right-[10%] bottom-[20%]", delay: 1.5 },
];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -120]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} className="relative isolate min-h-[100dvh] overflow-hidden" aria-labelledby="hero-title">
      {/* Gradient background — no video, no Three.js */}
      <div className="absolute inset-0 -z-20 bg-[radial-gradient(60%_60%_at_20%_30%,rgba(123,97,255,.35),transparent_70%),radial-gradient(50%_50%_at_85%_75%,rgba(255,106,61,.25),transparent_70%),radial-gradient(40%_40%_at_70%_10%,rgba(47,243,197,.18),transparent_70%)] bg-ink-950" />
      <div className="grid-fade absolute inset-0 -z-10 opacity-50" aria-hidden />
      <div className="pointer-events-none absolute inset-y-0 left-0 z-0 w-full bg-gradient-to-r from-ink-950/85 via-ink-950/40 to-transparent md:w-[70%]" aria-hidden />

      {/* Floating signal chips */}
      <div className="pointer-events-none absolute inset-0 -z-10 hidden md:left-[38%] md:block" aria-hidden>
        {CHIPS.map((c) => (
          <motion.div
            key={c.label}
            className={`glass absolute ${c.pos} flex items-center gap-3 rounded-2xl px-4 py-3`}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: [0, -8, 0], scale: 1 }}
            transition={{ opacity: { delay: c.delay, duration: 0.8 }, scale: { delay: c.delay, duration: 0.8, ease: EASE }, y: { delay: c.delay + 0.8, duration: 5, repeat: Infinity, ease: "easeInOut" } }}
          >
            <c.icon className={`size-4 ${c.color}`} />
            <span className="text-sm text-fg">{c.label}</span>
            <span className={`font-mono text-sm font-semibold ${c.color}`}>{c.value}</span>
          </motion.div>
        ))}
      </div>

      {/* Content */}
      <motion.div style={{ y: contentY, opacity: contentOpacity }} className="container relative z-10 flex min-h-[100dvh] flex-col justify-center pb-16 pt-28 md:pt-24">
        <div className="max-w-2xl">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
            className="beam-border glass mb-7 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm text-fg-muted"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint opacity-70" />
              <span className="relative inline-flex size-2 rounded-full bg-mint" />
            </span>
            Explainable scam detection
          </motion.p>

          <RevealWords
            id="hero-title"
            as="h1"
            immediate
            delay={0.35}
            text="Check before you trust."
            accent={["trust"]}
            className="font-display text-[clamp(2.9rem,8.2vw,6.4rem)] font-extrabold leading-[0.98] tracking-[-0.04em] text-fg"
          />

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.9 }}
            className="mt-6 max-w-[34rem] text-lg leading-relaxed text-fg-muted md:text-xl"
          >
            Verify companies, job offers, internships and messages in seconds. Every risk score comes with the reasons behind it.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 1.1 }}
            className="mt-9 flex max-w-xl flex-col gap-4"
          >
            <QuickCheck />
            <Link href="/assistant" className="group inline-flex w-fit items-center gap-1.5 pl-4 text-sm text-fg-muted transition-colors hover:text-fg">
              Or ask the assistant
              <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
