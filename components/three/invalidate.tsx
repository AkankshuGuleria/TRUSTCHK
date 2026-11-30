"use client";

import { createContext, useContext } from "react";

/**
 * invalidate.tsx — PLACEHOLDER (Three.js removed for performance).
 * Stubs out StillContext and useSceneClock so files that import them
 * still compile cleanly without @react-three/fiber being present.
 */
export const StillContext = createContext(false);

// Minimal type stub so callers don't need to change their signatures.
type ClockState = { clock: { elapsedTime: number } };

export function useSceneClock() {
  const still = useContext(StillContext);
  return (state: ClockState, delta = 0) => ({
    t: still ? 2.5 : state.clock.elapsedTime,
    dt: still ? 0 : delta,
  });
}
