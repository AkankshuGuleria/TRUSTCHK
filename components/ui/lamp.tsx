"use client";

import type { ReactNode } from "react";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useReducedMotionSafe } from "@/components/fx/use-reduced-motion";
import { cn } from "@/lib/utils";

export function LampContainer({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const lightDrift = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : -28]);
  const ease = [0.16, 1, 0.3, 1] as const;

  return (
    <section ref={sectionRef} className={cn("relative isolate overflow-hidden bg-midnight", className)} aria-labelledby="hero-title">
      <motion.div
        className="pointer-events-none absolute -top-[5%] left-0 h-[110%] w-full"
        style={{ y: lightDrift }}
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reduceMotion ? 0 : 1.2, ease }}
        aria-hidden
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_12%,rgba(114,201,193,.12),transparent_45%),linear-gradient(180deg,#0C1718_0%,#081112_76%)]" />
        <motion.div
          className="absolute left-1/2 top-[-18%] h-[82%] w-[28%] origin-top -translate-x-1/2"
          style={{
            background:
              "conic-gradient(from 180deg at 50% 0%, transparent 38%, rgba(114,201,193,.16) 48%, rgba(114,201,193,.42) 50%, rgba(114,201,193,.16) 52%, transparent 62%)",
            filter: "blur(1px)",
          }}
          initial={reduceMotion ? false : { opacity: 0, scaleY: 0.15 }}
          animate={{ opacity: 0.9, scaleY: 1 }}
          transition={{ duration: reduceMotion ? 0 : 1.8, delay: reduceMotion ? 0 : 0.15, ease }}
        />
        <motion.div
          className="absolute left-[calc(50%-1px)] top-[-8%] h-[58%] w-[32%] origin-top"
          style={{
            background:
              "conic-gradient(from 250deg at 100% 0%, rgba(114,201,193,.34), transparent 25%)",
            filter: "blur(9px)",
          }}
          initial={reduceMotion ? false : { opacity: 0, scaleX: 0.28 }}
          animate={{ opacity: 0.62, scaleX: 1 }}
          transition={{ duration: reduceMotion ? 0 : 1.7, delay: reduceMotion ? 0 : 0.35, ease }}
        />
        <motion.div
          className="absolute left-1/2 top-[15%] h-[22rem] w-[24rem] -translate-x-1/2 rounded-full bg-teal-300/10 blur-[70px]"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduceMotion ? 0 : 1.4, delay: reduceMotion ? 0 : 0.55 }}
        />
        <motion.div
          className="hidden lg:block absolute left-1/2 top-[25.5%] h-px -translate-x-1/2 bg-gradient-to-r from-transparent via-teal-100 to-transparent shadow-[0_0_28px_8px_rgba(114,201,193,.28)]"
          style={{ width: "min(86%, 960px)" }}
          initial={reduceMotion ? false : { scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 0.9 }}
          transition={{ duration: reduceMotion ? 0 : 1.45, delay: reduceMotion ? 0 : 0.8, ease }}
        />
        <div className="grid-fade-dark absolute inset-0 opacity-25" />
      </motion.div>

      <div className="relative z-10">{children}</div>
    </section>
  );
}
