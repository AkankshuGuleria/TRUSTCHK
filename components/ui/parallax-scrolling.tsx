"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import { QuickCheck } from "@/components/home/quick-check";
import { AnimatedAsciiLaptop } from "@/components/home/AnimatedAsciiLaptop";
import { LampContainer } from "@/components/ui/lamp";
import { useReducedMotionSafe } from "@/components/fx/use-reduced-motion";

export function ParallaxComponent() {
  const reduceMotion = useReducedMotionSafe();
  const ease = [0.16, 1, 0.3, 1] as const;

  return (
    <LampContainer className="min-h-[680px] md:min-h-[760px]">
      <div className="container grid min-h-[680px] items-center justify-center gap-8 pb-10 pt-24 text-center md:min-h-[760px] md:pb-14 md:pt-28 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] lg:gap-10 lg:text-left">
        <div className="mx-auto flex w-full max-w-[620px] flex-col items-center lg:mx-0 lg:items-start">
          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.7, delay: reduceMotion ? 0 : 0.3, ease }}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-100/15 bg-white/[0.045] px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-teal-100 backdrop-blur-md md:mb-6"
          >
            Evidence before action
          </motion.p>

          <motion.h1
            id="hero-title"
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.95, delay: reduceMotion ? 0 : 0.1, ease }}
            className="max-w-[12ch] font-display text-[clamp(3.2rem,8vw,6.8rem)] font-semibold leading-[0.95] tracking-[-0.065em] text-fg lg:text-[clamp(3.25rem,5.2vw,5.25rem)]"
          >
            Check before you <span className="text-emerald">trust.</span>
          </motion.h1>

          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.85, delay: reduceMotion ? 0 : 0.18, ease }}
            className="mt-5 max-w-[38rem] text-base leading-relaxed text-fg-muted md:mt-6 md:text-xl"
          >
            Verify companies, job offers, internships and messages before you share money or personal details.
          </motion.p>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.85, delay: reduceMotion ? 0 : 0.25, ease }}
            className="mt-5 w-full max-w-[620px] md:mt-8"
          >
            <QuickCheck className="parallax-search" />
            <Link href="/community" className="parallax-secondary-link mx-auto mt-3 lg:mx-0">
              Explore community reports
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </motion.div>
        </div>
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.85, delay: reduceMotion ? 0 : 0.2, ease }}
          className="mx-auto w-full max-w-[620px] lg:max-w-none"
        >
          <AnimatedAsciiLaptop />
        </motion.div>
      </div>
    </LampContainer>
  );
}
