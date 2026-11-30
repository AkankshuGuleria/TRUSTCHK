import Link from "next/link";
import { ArrowLeft, ScanSearch } from "lucide-react";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="relative isolate grid min-h-[100dvh] place-items-center overflow-hidden px-4 pt-20 text-center">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(50%_50%_at_50%_40%,rgba(123,97,255,.25),transparent_70%)]" aria-hidden />
      <div>
        <p aria-hidden className="text-tri select-none font-display text-[clamp(7rem,28vw,18rem)] font-extrabold leading-none tracking-tighter">
          404
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-fg md:text-4xl">This page does not check out.</h1>
        <p className="mx-auto mt-3 max-w-md text-fg-muted">The link may be broken, or the page was moved. If someone sent you here claiming to be us, be careful.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/">
            <ArrowLeft className="size-4" aria-hidden /> Back home
          </ButtonLink>
          <ButtonLink href="/verify" variant="glass">
            <ScanSearch className="size-4" aria-hidden /> Run a check
          </ButtonLink>
        </div>
        <p className="mt-6 text-sm text-fg-dim">
          Looking for a company? <Link href="/companies" className="text-mint hover:underline">Search profiles</Link>
        </p>
      </div>
    </section>
  );
}
