import Link from "next/link";
import {
  ArrowUpRight,
  Briefcase,
  Building2,
  GraduationCap,
  Award,
  Mail,
  Globe2,
  MessageSquareWarning,
  Presentation,
  Sparkles,
} from "lucide-react";
import { CATEGORIES } from "@/lib/data/categories";
import { SpotlightCard, ScrambleText } from "@/components/fx/interactive";
import { Reveal, RevealWords } from "@/components/fx/reveal";
import { cn } from "@/lib/utils";

const ICONS: Record<string, typeof Building2> = {
  company: Building2,
  job: Briefcase,
  internship: Sparkles,
  training: Presentation,
  course: Award,
  scholarship: GraduationCap,
  email: Mail,
  website: Globe2,
  message: MessageSquareWarning,
};

// Exactly nine cells for nine categories, four columns, four full rows.
const LAYOUT: Record<string, string> = {
  company: "lg:col-span-2 lg:row-span-2",
  job: "lg:col-span-2",
  internship: "",
  training: "",
  course: "",
  scholarship: "",
  email: "lg:col-span-2",
  website: "lg:col-span-2",
  message: "lg:col-span-2",
};

const SPOT: Record<string, string> = {
  plasma: "rgba(123,97,255,.25)",
  ember: "rgba(255,106,61,.22)",
  mint: "rgba(47,243,197,.2)",
};

function Visual({ value }: { value: string }) {
  if (value === "company")
    return (
      <div className="relative mt-auto h-48 overflow-hidden rounded-2xl" aria-hidden>
        <div className="absolute inset-0 bg-[radial-gradient(80%_120%_at_0%_100%,rgba(123,97,255,.55),transparent_60%),radial-gradient(70%_100%_at_100%_0%,rgba(47,243,197,.35),transparent_60%),radial-gradient(60%_80%_at_80%_100%,rgba(255,106,61,.45),transparent_60%)]" />
        <div className="grid-fade absolute inset-0 opacity-70" />
        <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-2">
          {["Registry format", "Official domain", "Community reports"].map((t, i) => (
            <div key={t} className="glass flex items-center justify-between rounded-xl px-3 py-2 text-xs text-fg" style={{ marginLeft: i * 16 }}>
              {t}
              <span className="font-mono text-mint">checked</span>
            </div>
          ))}
        </div>
      </div>
    );
  if (value === "email")
    return (
      <div className="mt-auto flex flex-wrap gap-2" aria-hidden>
        {["free-mail sender", "credential request", "lookalike domain"].map((t) => (
          <span key={t} className="rounded-full bg-risk-high/10 px-3 py-1 font-mono text-xs text-risk-high ring-1 ring-risk-high/25">
            {t}
          </span>
        ))}
      </div>
    );
  if (value === "website")
    return (
      <div className="mt-auto rounded-2xl bg-ink-950/70 p-3 font-mono text-xs ring-1 ring-white/[0.06]" aria-hidden>
        <span className="text-fg-dim">https://</span>
        <span className="text-risk-moderate">careers-</span>
        <ScrambleText text="kestrel" className="text-fg" />
        <span className="text-risk-high">.top</span>
      </div>
    );
  if (value === "message")
    return (
      <div className="mt-auto flex flex-col gap-2" aria-hidden>
        <div className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-white/[0.06] px-3 py-2 text-xs text-fg-muted">Selected! Pay Rs 999 to confirm your seat today.</div>
        <div className="ml-auto w-fit rounded-2xl rounded-br-md bg-mint/15 px-3 py-2 text-xs text-mint">Checking with TrustCheck first.</div>
      </div>
    );
  return null;
}

export function CategoriesBento() {
  return (
    <section className="container py-28 md:py-36" aria-labelledby="bento-title">
      <div className="mb-14 max-w-3xl">
        <RevealWords
          id="bento-title"
          text="Nine ways a scam reaches you. One place to check them all."
          accent={["One", "place"]}
          className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-fg md:text-6xl"
        />
      </div>
      <div className="grid auto-rows-[minmax(190px,auto)] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORIES.map((c, i) => {
          const Icon = ICONS[c.value];
          const big = c.value === "company";
          return (
            <Reveal key={c.value} delay={i * 0.05} className={cn(LAYOUT[c.value], big && "sm:col-span-2")}>
              <Link href={`/verify?category=${c.value}`} className="group block h-full rounded-3xl">
                <SpotlightCard color={SPOT[c.accent]} className="foil flex h-full flex-col gap-4 p-6 transition-transform duration-500 ease-out-expo group-hover:-translate-y-1">
                  <div className="flex items-start justify-between">
                    <span
                      className={cn(
                        "clay grid size-12 place-items-center rounded-2xl",
                        c.accent === "plasma" && "text-plasma-soft",
                        c.accent === "ember" && "text-ember-soft",
                        c.accent === "mint" && "text-mint",
                      )}
                    >
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <ArrowUpRight className="size-5 text-fg-dim transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden />
                  </div>
                  <div>
                    <h3 className={cn("font-display font-bold text-fg", big ? "text-3xl" : "text-xl")}>{c.label}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{big ? c.blurb : c.short}</p>
                  </div>
                  <Visual value={c.value} />
                </SpotlightCard>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
