"use client";

import type { ReactNode } from "react";
import type { MotionValue } from "motion/react";

/**
 * SceneGate — PLACEHOLDER (Three.js removed for performance)
 * Renders the fallback unconditionally until 3D scenes are restored.
 */
export function SceneGate({
  fallback,
  className,
}: {
  desktopOnly?: boolean;
  scene: "hero" | "globe";
  progress?: MotionValue<number>;
  fallback: ReactNode;
  className?: string;
}) {
  return <div className={className}>{fallback}</div>;
}
