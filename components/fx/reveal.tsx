"use client";

import { useReducedMotionSafe } from "@/components/fx/use-reduced-motion";
import { motion, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Fade-and-rise on first view. Used to sequence content as the reader arrives. */
export function Reveal({ delay = 0, y = 28, className, children, ...rest }: HTMLMotionProps<"div"> & { delay?: number; y?: number }) {
  const reduce = useReducedMotionSafe();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: reduce ? 0 : 0.45, delay: reduce ? 0 : delay, ease: EASE }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function RevealSection({
  delay = 0,
  y = 24,
  className,
  children,
  ...rest
}: HTMLMotionProps<"section"> & { delay?: number; y?: number }) {
  const reduce = useReducedMotionSafe();
  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: reduce ? 0 : 0.45, delay: reduce ? 0 : delay, ease: EASE }}
      className={className}
      {...rest}
    >
      {children}
    </motion.section>
  );
}

/**
 * Headline reveal: each word rises out of a clipping mask in sequence.
 * Words in `accent` get the tri-colour gradient.
 */
export function RevealWords({
  text,
  accent = [],
  as: Tag = "h2",
  className,
  delay = 0,
  immediate = false,
  id,
}: {
  id?: string;
  text: string;
  accent?: string[];
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  delay?: number;
  immediate?: boolean;
}) {
  const reduce = useReducedMotionSafe();
  const words = text.split(" ");
  const MotionTag = motion[Tag];
  return (
    <MotionTag
      id={id}
      className={cn("flex flex-wrap gap-x-[0.25em]", className)}
      initial={reduce ? false : "hidden"}
      {...(immediate ? { animate: "show" } : { whileInView: "show", viewport: { once: true, amount: 0.5 } })}
      transition={{ staggerChildren: 0.07, delayChildren: delay }}
      aria-label={text}
    >
      {words.map((w, i) => (
        <span key={`${w}-${i}`} className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em]" aria-hidden>
          <motion.span
            className={cn("inline-block", accent.includes(w.replace(/[.,!?]/g, "")) && "text-tri")}
            variants={{ hidden: { y: reduce ? "0%" : "110%", rotate: reduce ? 0 : 4 }, show: { y: "0%", rotate: 0 } }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            {w}
          </motion.span>
        </span>
      ))}
    </MotionTag>
  );
}
