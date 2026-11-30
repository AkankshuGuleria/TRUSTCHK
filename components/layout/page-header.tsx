import type { ReactNode } from "react";
import { RevealWords, Reveal } from "@/components/fx/reveal";
import { cn } from "@/lib/utils";

const WASH: Record<string, string> = {
  plasma: "radial-gradient(55% 80% at 15% 0%, rgba(76,183,174,.22), transparent 70%)",
  ember: "radial-gradient(55% 80% at 15% 0%, rgba(248,113,113,.12), transparent 70%)",
  mint: "radial-gradient(55% 80% at 15% 0%, rgba(114,201,193,.2), transparent 70%)",
};

/** Inner-page header with a restrained teal wash, title and optional description. */
export function PageHeader({
  title,
  accent = [],
  lede,
  tone = "plasma",
  children,
  className,
}: {
  title: string;
  accent?: string[];
  lede?: string;
  tone?: "plasma" | "ember" | "mint";
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("page-heading relative isolate overflow-hidden pb-10 pt-28 md:pb-12 md:pt-36", className)}>
      <div className="absolute inset-0 -z-10" style={{ background: WASH[tone] }} aria-hidden />
      <div className="grid-fade absolute inset-0 -z-10 opacity-40" aria-hidden />
      <div className="container">
        <RevealWords
          as="h1"
          immediate
          text={title}
          accent={accent}
          className="max-w-4xl font-display text-[clamp(2.2rem,4.6vw,4rem)] font-extrabold leading-[1.12] tracking-[-0.03em] text-fg"
        />
        {lede ? (
          <Reveal delay={0.25}>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-fg-muted">{lede}</p>
          </Reveal>
        ) : null}
        {children ? (
          <Reveal delay={0.35} className="mt-8">
            {children}
          </Reveal>
        ) : null}
      </div>
    </header>
  );
}
