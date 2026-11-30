import { RevealWords, Reveal } from "@/components/fx/reveal";
import { QuickCheck } from "@/components/home/quick-check";

/** Closing moment: a lamp-style light cone over one action. */
export function FinalCta() {
  return (
    <section className="relative isolate overflow-hidden py-32 md:py-44" aria-labelledby="cta-title">
      <div className="absolute left-1/2 top-0 -z-10 h-[520px] w-[900px] -translate-x-1/2 bg-[conic-gradient(from_180deg_at_50%_0%,transparent_35%,rgba(123,97,255,.45)_45%,rgba(255,106,61,.4)_50%,rgba(47,243,197,.4)_55%,transparent_65%)] opacity-70 blur-2xl" aria-hidden />
      <div className="absolute left-1/2 top-0 -z-10 h-px w-[60%] -translate-x-1/2 bg-tri-mix" aria-hidden />
      <div className="container flex flex-col items-center text-center">
        <RevealWords
          id="cta-title"
          text="Before you pay anyone, paste it here."
          accent={["paste", "it", "here."]}
          className="max-w-4xl justify-center font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-fg md:text-7xl"
        />
        <Reveal delay={0.2} className="mt-12 w-full max-w-2xl">
          <QuickCheck />
          <p className="mt-4 text-sm text-fg-dim">Free, no account needed. Results in under a second.</p>
        </Reveal>
      </div>
    </section>
  );
}
