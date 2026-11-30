"use client";

import { useReducedMotionSafe } from "@/components/fx/use-reduced-motion";
import { useCallback, useEffect, useRef, useState, type ReactNode, type PointerEvent } from "react";
import { motion, useInView, useMotionValue, useSpring, useTransform, animate } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * Magnetic: element leans toward the pointer and springs back on leave.
 * Motion values only, so no React re-render per pointer move.
 */
export function Magnetic({ children, strength = 0.35, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });

  const onMove = (e: PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div ref={ref} style={{ x, y }} onPointerMove={onMove} onPointerLeave={reset} className={cn("inline-block", className)}>
      {children}
    </motion.div>
  );
}

/**
 * Spotlight card: a soft radial light follows the cursor across the surface
 * and lights the border. Position is written to CSS variables directly.
 */
export function SpotlightCard({
  children,
  className,
  color = "rgba(123,97,255,.22)",
}: {
  children: ReactNode;
  className?: string;
  color?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      className={cn(
        "group/spot relative overflow-hidden rounded-3xl border border-white/[0.07] bg-ink-850/80",
        "before:pointer-events-none before:absolute before:inset-0 before:opacity-0 before:transition-opacity before:duration-500 hover:before:opacity-100",
        "before:bg-[radial-gradient(420px_circle_at_var(--mx)_var(--my),var(--spot),transparent_65%)]",
        className,
      )}
      style={{ ["--spot" as string]: color, ["--mx" as string]: "50%", ["--my" as string]: "50%" }}
    >
      {children}
    </div>
  );
}

/** 3D parallax tilt that tracks the pointer, with a moving glare highlight. */
export function TiltCard({ children, className, max = 10 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 160, damping: 18 });
  const sy = useSpring(py, { stiffness: 160, damping: 18 });
  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const glareX = useTransform(sx, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(sy, [0, 1], ["0%", "100%"]);

  const onMove = (e: PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const reset = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <div style={{ perspective: 1000 }} className={className}>
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={reset}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative h-full rounded-3xl"
      >
        {children}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300 [@media(hover:hover)]:group-hover:opacity-100"
          style={{
            background: useTransform(
              [glareX, glareY] as never,
              ([x, y]: string[]) => `radial-gradient(500px circle at ${x} ${y}, rgba(255,255,255,.10), transparent 50%)`,
            ),
          }}
        />
      </motion.div>
    </div>
  );
}

/** Counts up to `value` when scrolled into view. */
export function NumberTicker({ value, className, suffix = "" }: { value: number; className?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotionSafe();
  useEffect(() => {
    if (!inView || !ref.current) return;
    const el = ref.current;
    if (reduce) {
      el.textContent = `${value.toLocaleString("en-IN")}${suffix}`;
      return;
    }
    const controls = animate(0, value, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => (el.textContent = `${Math.round(v).toLocaleString("en-IN")}${suffix}`),
    });
    return () => controls.stop();
  }, [inView, value, suffix, reduce]);
  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      0{suffix}
    </span>
  );
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=?";

/** Text scramble: characters decode from noise into the final string. */
export function ScrambleText({ text, className, trigger = "view" }: { text: string; className?: string; trigger?: "view" | "hover" }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const reduce = useReducedMotionSafe();
  const [display, setDisplay] = useState(text);

  const timer = useRef<number | undefined>(undefined);
  const run = useCallback(() => {
    window.clearInterval(timer.current);
    if (reduce) { setDisplay(text); return; }
    let frame = 0;
    const total = text.length * 2 + 8;
    const id = window.setInterval(() => {
      frame++;
      setDisplay(
        text
          .split("")
          .map((ch, i) => (ch === " " ? " " : i < frame / 2 ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join(""),
      );
      if (frame >= total) {
        window.clearInterval(id);
        setDisplay(text);
      }
    }, 28);
    timer.current = id;
    return () => window.clearInterval(id);
  }, [reduce, text]);

  useEffect(() => () => window.clearInterval(timer.current), []);

  useEffect(() => {
    if (trigger === "view" && inView) return run();
  }, [inView, trigger, run]);

  return (
    <span ref={ref} className={cn("font-mono", className)} onPointerEnter={trigger === "hover" ? run : undefined} aria-label={text}>
      <span aria-hidden>{display}</span>
    </span>
  );
}

/** Single horizontal marquee. Pauses on hover; collapses to static under reduced motion. */
export function Marquee({ children, className, duration = 40 }: { children: ReactNode; className?: string; duration?: number }) {
  return (
    <div
      className={cn("group/mq relative flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]", className)}
    >
      <div
        className="flex w-max shrink-0 animate-marquee items-center group-hover/mq:[animation-play-state:paused]"
        style={{ ["--marquee-duration" as string]: `${duration}s` }}
      >
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
