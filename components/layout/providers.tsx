"use client";

import { type ReactNode } from "react";
import { SessionProvider } from "next-auth/react";
import { MotionConfig } from "motion/react";

/**
 * Providers — Lenis smooth scroll removed for performance.
 * Re-add when needed: import Lenis from "lenis"
 */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider refetchOnWindowFocus={false}>
      <MotionConfig reducedMotion="user">
        {children}
      </MotionConfig>
    </SessionProvider>
  );
}
