"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./panel-stack.module.css";

export function PanelStack({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const stack = root.current!;
    const panels = Array.from(stack.children) as HTMLElement[];
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let starts: number[] = [];
    function draw() {
      frame = 0;
      const height = window.innerHeight;
      const top = stack.getBoundingClientRect().top;
      const depth = media.matches ? .045 : .105;
      panels.forEach((panel, index) => {
        const distance = top + starts[index];
        const next = top + starts[index + 1];
        const retreat = index === panels.length - 1 ? 0 : Math.max(0, Math.min(height, height - next));
        const enter = index === 0 ? 0 : Math.max(0, Math.min(1, (distance - height * .42) / (height * .58)));
        const scale = 1 - depth * (retreat / height + enter * .6);
        panel.style.setProperty("--panel-scale", scale.toFixed(4));
        panel.style.setProperty("--panel-offset", (retreat * .72).toFixed(1) + "px");
        panel.style.setProperty("--panel-origin", retreat > 0 ? "calc(100% - 40vh)" : "min(30vh, 50%)");
      });
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const measure = () => { starts = panels.map(panel => panel.offsetTop); schedule(); };
    const sizes = new ResizeObserver(measure);
    panels.forEach(panel => sizes.observe(panel));
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    media.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      media.removeEventListener("change", schedule);
    };
  }, []);
  return <div ref={root} className={styles.stack}>{children}</div>;
}
