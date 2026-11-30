"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Eye, Scale, ShieldQuestion, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  {
    icon: Eye,
    title: "Every score is explained",
    body: "No black box. Each point of risk links to a named rule and a plain-language reason you can check yourself.",
    color: "#7B61FF",
  },
  {
    icon: ShieldQuestion,
    title: "No data is not a clean record",
    body: "When we cannot see something, we say so. Missing evidence is shown as insufficient, never as safe or as fraud.",
    color: "#FF6A3D",
  },
  {
    icon: Scale,
    title: "Reports are moderated",
    body: "Community reports are allegations until a moderator reviews them. Organisations are never labelled criminal on one claim.",
    color: "#2FF3C5",
  },
  {
    icon: Lock,
    title: "Your pastes stay yours",
    body: "Checks run without an account. We store the result, not the raw message, and reporter identities are never public.",
    color: "#A897FF",
  },
];

/** Expanding strip accordion. Hover or focus a strip to open it; stacks on mobile. */
export function Principles() {
  const [open, setOpen] = useState(0);
  return (
    <section className="container py-28 md:py-36" aria-labelledby="principles-title">
      <h2 id="principles-title" className="mb-14 max-w-2xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-fg md:text-6xl">
        Built on four promises.
      </h2>
      <div className="flex flex-col gap-3 lg:h-[420px] lg:flex-row">
        {ITEMS.map((item, i) => {
          const isOpen = open === i;
          return (
            <motion.button
              key={item.title}
              type="button"
              layout
              onMouseEnter={() => setOpen(i)}
              onFocus={() => setOpen(i)}
              onClick={() => setOpen(i)}
              aria-expanded={isOpen}
              transition={{ layout: { type: "spring", stiffness: 200, damping: 28 } }}
              className={cn(
                "clay relative flex flex-col overflow-hidden rounded-4xl p-7 text-left lg:h-full",
                isOpen ? "lg:flex-[3]" : "lg:flex-1",
              )}
            >
              <div
                className="pointer-events-none absolute -bottom-24 -right-24 size-72 rounded-full blur-3xl transition-opacity duration-700"
                style={{ background: item.color, opacity: isOpen ? 0.35 : 0.08 }}
                aria-hidden
              />
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ink-950/60 shadow-neu" style={{ color: item.color }}>
                <item.icon className="size-5" aria-hidden />
              </span>
              <h3 className={cn("relative mt-auto pt-10 font-display font-bold leading-tight text-fg transition-[font-size] duration-500", isOpen ? "text-2xl md:text-3xl" : "text-xl")}>{item.title}</h3>
              <motion.p
                initial={false}
                animate={{ opacity: isOpen ? 1 : 0, height: isOpen ? "auto" : 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="relative max-w-md overflow-hidden text-[15px] leading-relaxed text-fg-muted"
              >
                <span className="block pt-3">{item.body}</span>
              </motion.p>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
