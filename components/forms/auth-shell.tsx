import type { ReactNode } from "react";
import { BadgeCheck, Database } from "lucide-react";
import { VideoBackdrop } from "@/components/media/video-backdrop";

/** Split auth layout: cinematic video panel and a focused form column. */
export function AuthShell({ title, lede, dbReady, children }: { title: string; lede: string; dbReady: boolean; children: ReactNode }) {
  return (
    <div className="container grid min-h-[100dvh] items-center gap-10 pb-16 pt-28 lg:grid-cols-2 lg:pt-24">
      <div className="relative hidden h-[640px] overflow-hidden rounded-4xl lg:block" aria-hidden>
        <div className="absolute inset-0 bg-tri-mix opacity-40" />
        <VideoBackdrop className="absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/30 to-transparent" />
        <div className="glass absolute bottom-8 left-8 right-8 rounded-3xl p-6">
          <BadgeCheck className="size-6 text-mint" />
          <p className="mt-3 font-display text-2xl font-bold leading-snug text-fg">Save your checks. Share your experience. Help someone make a better decision.</p>
        </div>
      </div>
      <div className="mx-auto w-full max-w-md">
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-fg md:text-5xl">{title}</h1>
        <p className="mt-3 text-fg-muted">{lede}</p>
        {!dbReady ? (
          <p className="mt-6 flex items-start gap-2 rounded-2xl bg-ember/10 p-4 text-sm text-ember-soft ring-1 ring-ember/25" role="note">
            <Database className="mt-0.5 size-4 shrink-0" aria-hidden />
            Accounts are not available in demo mode. You can still run a check; reports will not be saved.
          </p>
        ) : null}
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}
