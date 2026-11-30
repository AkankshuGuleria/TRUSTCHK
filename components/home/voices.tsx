import { SpotlightCard } from "@/components/fx/interactive";
import { Reveal } from "@/components/fx/reveal";
import type { CommunityPost } from "@/lib/data/sample";

const COLORS = ["rgba(123,97,255,.2)", "rgba(255,106,61,.18)", "rgba(47,243,197,.18)"];

/** Masonry of community experiences. */
export function Voices({ posts }: { posts: CommunityPost[] }) {
  return (
    <section className="container py-28 md:py-36" aria-labelledby="voices-title">
      <h2 id="voices-title" className="mb-14 max-w-2xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-fg md:text-6xl">
        Caught in time, shared so others are too.
      </h2>
      <div className="columns-1 gap-4 md:columns-2 lg:columns-3">
        {posts.map((p, i) => (
          <Reveal key={p.id} delay={(i % 3) * 0.08} className="mb-4 break-inside-avoid">
            <SpotlightCard color={COLORS[i % 3]} className="p-7">
              <blockquote>
                <p className="font-display text-xl font-semibold leading-snug text-fg">&ldquo;{p.title}&rdquo;</p>
                <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-fg-muted">{p.excerpt}</p>
              </blockquote>
              <footer className="mt-6 flex items-center gap-3">
                <span
                  className="grid size-10 place-items-center rounded-full font-display text-sm font-bold text-ink-950"
                  style={{ background: ["#A897FF", "#FF9C7C", "#8DFBE1"][i % 3] }}
                  aria-hidden
                >
                  {p.author
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </span>
                <span className="flex flex-col">
                  <cite className="text-sm font-medium not-italic text-fg">{p.author}</cite>
                  <span className="text-xs text-fg-dim">{p.role}</span>
                </span>
              </footer>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
