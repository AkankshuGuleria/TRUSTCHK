"use client";

import { useSession } from "next-auth/react";
import { Logo } from "@/components/layout/logo";
import { KineticNavigation } from "@/components/ui/sterling-gate-kinetic-navigation";
import { ButtonLink } from "@/components/ui/button";

const LINKS = [
  { href: "/verify", label: "Verify" },
  { href: "/community", label: "Community" },
  { href: "/assistant", label: "Assistant" },
];

export function SiteHeader() {
  const { status } = useSession();
  const authed = status === "authenticated";

  return (
    <>
      <a href="#main" className="sr-only z-toast rounded-full bg-mint px-4 py-2 text-ink-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <KineticNavigation
        items={LINKS}
        brand={<Logo cat />}
        actions={
          <>
            <ButtonLink href={authed ? "/dashboard" : "/login"} variant="ghost" size="sm">
              {authed ? "Dashboard" : "Sign in"}
            </ButtonLink>
            <ButtonLink href="/verify" size="sm">
              Run a check
            </ButtonLink>
          </>
        }
      />
    </>
  );
}


