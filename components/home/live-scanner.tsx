"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { analyze } from "@/lib/verification/engine";
import { SAMPLE_COMPANIES, SAMPLE_SCAMS } from "@/lib/data/sample";
import { RiskGauge } from "@/components/verify/risk-gauge";
import { RiskBadge } from "@/components/ui/badges";
import { ButtonLink } from "@/components/ui/button";
import { Reveal, RevealWords } from "@/components/fx/reveal";
import { cn } from "@/lib/utils";

const CTX = {
  scams: SAMPLE_SCAMS.map(({ id, title, organisation, domain }) => ({ id, title, organisation, domain })),
  companies: SAMPLE_COMPANIES.map(({ slug, name, officialDomain, status }) => ({ slug, name, officialDomain, status })),
};

const PRESETS = [
  {
    label: "Internship fee",
    text: "Congratulations! You have been selected for our remote design internship. Pay the kit fee of Rs 1999 within 24 hours to confirm. Contact us on WhatsApp.",
  },
  {
    label: "Recruiter email",
    text: "From: talent@infosys-careers.top\nPlease share your Aadhaar and the OTP you receive so we can complete your onboarding today.",
  },
  {
    label: "Genuine offer",
    text: "Hi Meera, following your interview on Tuesday, please find your offer letter attached. Reply to careers@kestrel-analytics.com with any questions. Kestrel Analytics, Pune.",
  },
];

/** A real, working mini version of the product: the same engine the API uses, running in the browser. */
export function LiveScanner() {
  const [text, setText] = useState(PRESETS[0].text);
  const deferred = useDeferredValue(text);
  const result = useMemo(() => analyze({ category: "message", fields: { message: deferred } }, CTX), [deferred]);

  return (
    <section className="container relative py-28 md:py-36" aria-labelledby="scanner-title">
      <div className="grid items-start gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="lg:sticky lg:top-32">
          <RevealWords
            id="scanner-title"
            text="Paste it. See exactly why."
            accent={["why."]}
            className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-fg md:text-6xl"
          />
          <Reveal delay={0.15}>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-fg-muted">
              This is the real engine, running in your browser. Edit the message and watch each signal add or remove risk.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setText(p.text)}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm transition-all duration-300",
                    text === p.text ? "clay text-fg shadow-glow-plasma" : "bg-white/[0.04] text-fg-muted ring-1 ring-white/10 hover:bg-white/[0.08] hover:text-fg",
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <ButtonLink href="/verify" variant="glass" className="mt-10">
              Open the full checker <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="glass-strong relative overflow-hidden rounded-4xl p-5 md:p-8">
          <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-plasma/25 blur-3xl" aria-hidden />
          <label htmlFor="scanner-input" className="text-sm font-medium text-fg">
            Message to analyse
          </label>
          <textarea
            id="scanner-input"
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 2000))}
            rows={5}
            className="neu-input mt-2 resize-none py-3 leading-relaxed"
          />

          <div className="mt-6 grid items-center gap-6 sm:grid-cols-[auto_1fr]">
            <RiskGauge score={result.riskScore} level={result.riskLevel} size={176} className="mx-auto" />
            <div aria-live="polite">
              <RiskBadge level={result.riskLevel} />
              <p className="mt-3 text-[15px] leading-relaxed text-fg-muted">{result.summary}</p>
            </div>
          </div>

          <ul className="mt-6 flex flex-col gap-2" aria-label="Signals">
            <AnimatePresence initial={false} mode="popLayout">
              {result.signals.slice(0, 5).map((s) => (
                <motion.li
                  layout
                  key={s.id}
                  initial={{ opacity: 0, x: -16, filter: "blur(4px)" }}
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  className="flex items-center gap-3 rounded-2xl bg-ink-900/70 px-4 py-3 ring-1 ring-white/[0.06]"
                >
                  <span
                    className={cn(
                      "grid size-7 shrink-0 place-items-center rounded-full",
                      s.kind === "negative" ? "bg-risk-high/15 text-risk-high" : "bg-mint/15 text-mint",
                    )}
                  >
                    {s.kind === "negative" ? <Plus className="size-3.5" /> : <Minus className="size-3.5" />}
                  </span>
                  <span className="flex-1 text-sm text-fg">{s.label}</span>
                  <span className={cn("font-mono text-sm font-semibold", s.kind === "negative" ? "text-risk-high" : "text-mint")}>
                    {s.weight > 0 ? `+${s.weight}` : s.weight}
                  </span>
                </motion.li>
              ))}
            </AnimatePresence>
            {result.signals.length === 0 ? <li className="px-1 text-sm text-fg-dim">No signals yet. Paste a message above.</li> : null}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
