"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { ClipboardPaste, Radar, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    icon: ClipboardPaste,
    title: "Paste what you received",
    body: "A company name, a recruiter's email, a link or the whole message. Nothing is stored unless you sign in and save it.",
    accent: "#7B61FF",
    lines: ["talent@infosys-careers.top", "Pay the onboarding fee of Rs 2,500", "Reply within 24 hours"],
  },
  {
    icon: Radar,
    title: "Every signal is scored",
    body: "Language, domains, sender identity and community reports are weighed by named rules. You see each one and its weight.",
    accent: "#FF6A3D",
    lines: ["Possible brand impersonation  +26", "Upfront payment demanded  +30", "Pressure and urgency  +12"],
  },
  {
    icon: ShieldCheck,
    title: "Act on the evidence",
    body: "Get a risk level, a confidence score that admits what is unknown, and clear next steps. Report it and warn others.",
    accent: "#2FF3C5",
    lines: ["Critical risk  92 / 100", "Do not pay any fee", "Report this to TrustCheck"],
  },
];

/** Scroll-pinned storytelling: the visual stays put while the steps scroll past it. */
export function ProcessSticky() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start center", "end center"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = Math.min(STEPS.length - 1, Math.max(0, Math.floor(v * STEPS.length)));
    if (next !== active) setActive(next);
  });
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const step = STEPS[active];

  return (
    <section ref={ref} className="container relative py-28 md:py-36" aria-labelledby="process-title">
      <h2 id="process-title" className="mb-16 max-w-2xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-fg md:text-6xl">
        From doubt to decision in three moves.
      </h2>

      <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
        {/* Pinned visual */}
        <div className="hidden lg:block">
          <div className="sticky top-28 h-[min(70vh,560px)]">
            <div className="relative h-full overflow-hidden rounded-4xl border border-white/[0.07] bg-ink-900 [perspective:1200px]">
              <motion.div
                className="absolute -inset-20 opacity-60 blur-3xl"
                animate={{ background: `radial-gradient(40% 40% at 50% 50%, ${step.accent}55, transparent 70%)` }}
                transition={{ duration: 0.8 }}
              />
              <div className="grid-fade absolute inset-0" />
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, rotateX: 18, y: 40, scale: 0.94 }}
                  animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
                  exit={{ opacity: 0, rotateX: -14, y: -40, scale: 0.96 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-10 flex flex-col justify-center gap-3"
                >
                  <step.icon className="mb-4 size-12" style={{ color: step.accent }} aria-hidden />
                  {step.lines.map((l, i) => (
                    <motion.div
                      key={l}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + i * 0.12, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      className="glass rounded-2xl px-5 py-4 font-mono text-sm text-fg"
                    >
                      {l}
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/[0.04]">
                <motion.div className="h-full bg-tri-mix" style={{ width: bar }} />
              </div>
            </div>
          </div>
        </div>

        {/* Scrolling steps */}
        <ol className="flex flex-col gap-6 lg:gap-0">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex min-h-[auto] flex-col justify-center lg:min-h-[70vh]">
              <div
                className={cn(
                  "rounded-4xl p-6 transition-all duration-700 md:p-8 lg:p-0",
                  "clay lg:border-0 lg:bg-none lg:shadow-none",
                  i === active ? "lg:opacity-100" : "lg:opacity-30",
                )}
              >
                <s.icon className="mb-5 size-8 lg:hidden" style={{ color: s.accent }} aria-hidden />
                <h3 className="font-display text-3xl font-bold text-fg md:text-4xl">{s.title}</h3>
                <p className="mt-4 max-w-md text-lg leading-relaxed text-fg-muted">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
