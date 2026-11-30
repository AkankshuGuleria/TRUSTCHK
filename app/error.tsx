"use client";

import { useEffect } from "react";
import { RotateCcw, TriangleAlert } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";

/** Route-level error boundary. Never shows stack traces or internal messages to visitors. */
export default function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[route-error]", error.digest ?? "no-digest");
  }, [error]);

  return (
    <section className="grid min-h-[80dvh] place-items-center px-4 pt-24 text-center">
      <div className="glass-strong max-w-lg rounded-4xl p-10">
        <TriangleAlert className="mx-auto size-10 text-risk-moderate" aria-hidden />
        <h1 className="mt-5 font-display text-3xl font-bold text-fg">Something went wrong.</h1>
        <p className="mt-3 text-fg-muted">We could not load this page. It may be a temporary problem with our data service.</p>
        {error.digest ? <p className="mt-3 font-mono text-xs text-fg-dim">Reference {error.digest}</p> : null}
        <div className="mt-8 flex justify-center gap-3">
          <Button onClick={reset}>
            <RotateCcw className="size-4" aria-hidden /> Try again
          </Button>
          <ButtonLink href="/" variant="glass">
            Home
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
