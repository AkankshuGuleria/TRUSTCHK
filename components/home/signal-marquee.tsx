import { Asterisk } from "lucide-react";
import { Marquee } from "@/components/fx/interactive";

const SIGNALS = [
  "Upfront fees",
  "Lookalike domains",
  "OTP requests",
  "Free-mail recruiters",
  "Shortened links",
  "Guaranteed placement",
  "Raw IP links",
  "Fake urgency",
  "Crypto payments",
];

/** The single marquee on the page: the patterns the engine watches for. */
export function SignalMarquee() {
  return (
    <section aria-label="Signals the engine detects" className="relative border-y border-white/[0.06] bg-ink-900/60 py-7">
      <Marquee duration={50}>
        {SIGNALS.map((s, i) => (
          <span key={s} className="flex items-center">
            <span
              className={
                i % 2
                  ? "px-8 font-display text-3xl font-bold text-transparent [-webkit-text-stroke:1px_rgba(244,242,250,.45)] md:text-5xl"
                  : "px-8 font-display text-3xl font-bold text-fg md:text-5xl"
              }
            >
              {s}
            </span>
            <Asterisk className={i % 3 === 0 ? "size-7 text-plasma" : i % 3 === 1 ? "size-7 text-ember" : "size-7 text-mint"} aria-hidden />
          </span>
        ))}
      </Marquee>
    </section>
  );
}
