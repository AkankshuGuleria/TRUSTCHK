import { cn } from "@/lib/utils";

const ARTS = [
  "radial-gradient(70% 90% at 15% 85%, rgba(123,97,255,.85), transparent 60%), radial-gradient(60% 80% at 90% 10%, rgba(47,243,197,.55), transparent 60%), #11101B",
  "conic-gradient(from 210deg at 70% 60%, rgba(255,106,61,.9), rgba(123,97,255,.7), rgba(47,243,197,.6), rgba(255,106,61,.9))",
  "radial-gradient(50% 70% at 80% 80%, rgba(255,106,61,.85), transparent 65%), radial-gradient(60% 70% at 20% 20%, rgba(123,97,255,.75), transparent 65%), #0C0B14",
  "linear-gradient(135deg, rgba(47,243,197,.75), rgba(123,97,255,.75) 55%, rgba(255,106,61,.75))",
  "radial-gradient(80% 80% at 50% 110%, rgba(47,243,197,.8), transparent 60%), radial-gradient(50% 60% at 50% -10%, rgba(255,106,61,.7), transparent 60%), #11101B",
];

/** Generative gradient artwork in the brand palette, one per guide. */
export function GuideCover({ index, label, className }: { index: number; label: string; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden", className)} aria-hidden>
      <div className="absolute inset-0 transition-transform duration-700 ease-out-expo group-hover:scale-110" style={{ background: ARTS[index % ARTS.length] }} />
      <div className="grid-fade absolute inset-0 opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-850 via-transparent to-transparent" />
      <span className="glass absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-medium text-fg">{label}</span>
    </div>
  );
}
