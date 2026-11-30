"use client";

import { useReducedMotionSafe } from "@/components/fx/use-reduced-motion";
import { useEffect, useRef } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { RISK_META, type RiskLevel } from "@/lib/verification/engine";
import { cn } from "@/lib/utils";

/** Radial 270-degree gauge. The arc and the number animate to the new score. */
export function RiskGauge({ score, level, size = 220, className }: { score: number; level: RiskLevel; size?: number; className?: string }) {
  const reduce = useReducedMotionSafe();
  const value = useMotionValue(0);
  const numberRef = useRef<HTMLSpanElement>(null);
  const meta = RISK_META[level];

  const r = 42;
  const circumference = 2 * Math.PI * r;
  const arc = circumference * 0.75;
  const dash = useTransform(value, (v) => `${(v / 100) * arc} ${circumference}`);

  useEffect(() => {
    const controls = animate(value, level === "insufficient" ? 0 : score, {
      duration: reduce ? 0 : 1.4,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        if (numberRef.current) numberRef.current.textContent = level === "insufficient" ? "--" : String(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [score, level, reduce, value]);

  return (
    <div className={cn("relative grid place-items-center", className)} style={{ width: size, height: size }} role="img" aria-label={`Risk score ${level === "insufficient" ? "not available" : `${score} out of 100`}, ${meta.label}`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-[225deg]" aria-hidden>
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,.07)" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${arc} ${circumference}`} />
        <motion.circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={meta.color}
          strokeWidth="7"
          strokeLinecap="round"
          style={{ strokeDasharray: dash, filter: `drop-shadow(0 0 4px ${meta.color}99)`, transition: "stroke .6s" }}
        />
      </svg>
      <div className="absolute inset-[18%] rounded-full bg-ink-900 shadow-neu" aria-hidden />
      <div className="relative flex flex-col items-center">
        <span ref={numberRef} className="font-display font-extrabold leading-none tabular-nums" style={{ color: meta.color, fontSize: size * 0.2 }}>
          0
        </span>
        <span className="mt-2 text-[11px] font-medium uppercase tracking-[0.16em] text-fg-dim">of 100</span>
      </div>
    </div>
  );
}
