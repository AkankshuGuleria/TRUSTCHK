"use client";

import { useEffect, useState } from "react";

/**
 * Hydration-safe reduced-motion preference. Returns false on the server and
 * on the first client render (so markup matches), then the real preference.
 */
export function useReducedMotionSafe(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduce(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduce;
}
