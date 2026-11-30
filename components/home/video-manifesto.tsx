"use client";

/**
 * VideoManifesto — PLACEHOLDER (video removed for performance)
 * Plain text section until video assets are added.
 */
export function VideoManifesto() {
  return (
    <section className="relative isolate h-[60vh] min-h-[400px] flex items-center justify-center overflow-hidden bg-ink-900" aria-labelledby="manifesto-title">
      <div className="absolute inset-0 bg-tri-mix opacity-10" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink-950 to-transparent" aria-hidden />
      <h2
        id="manifesto-title"
        className="px-4 text-center font-display text-[clamp(2.6rem,10vw,11.5rem)] font-extrabold uppercase leading-[0.85] text-fg"
      >
        Verified,
        <br />
        not assumed.
      </h2>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-ink-950 to-transparent" aria-hidden />
    </section>
  );
}
