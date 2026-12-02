"use client";

import { Children, useEffect, useRef, type ReactNode } from "react";
import styles from "./panel-stack.module.css";

export function PanelStack({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slots = Array.from(root.current!.children) as HTMLElement[];
    const panels = slots.map(slot => slot.firstElementChild as HTMLElement);
    const lastTransform = panels.map(() => "");
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let viewport = 0;
    let bounds: { top: number; bottom: number; range: number }[] = [];

    function paint() {
      frame = 0;
      const y = window.scrollY;
      bounds.forEach(({ top, bottom, range }, index) => {
        const enter = index === 0 ? 0 : Math.min(1, Math.max(0, (top - y - viewport + range) / range));
        // Hold the outgoing panel at its reading edge while the next panel covers it.
        // Tall sections finish scrolling their content before the hold begins.
        const hold = index === panels.length - 1 ? 0 : Math.min(viewport, Math.max(0, y - Math.max(top, bottom - viewport)));
        const depth = hold / viewport;
        const panel = panels[index];
        const scale = preference.matches ? 1 : 1 - .12 * enter - .18 * depth;
        const lift = preference.matches ? 0 : .08 * viewport * enter;
        const transform = hold || enter
          ? `translate3d(0, ${(hold + lift).toFixed(2)}px, 0) scale(${scale.toFixed(5)})`
          : "";
        if (lastTransform[index] === transform) return;
        lastTransform[index] = transform;
        panel.style.transform = transform;
        panel.style.transformOrigin = hold ? "center bottom" : "center top";
      });
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }

    function measure() {
      viewport = document.documentElement.clientHeight;
      bounds = slots.map(slot => {
        const box = slot.getBoundingClientRect();
        const top = box.top + window.scrollY;
        return { top, bottom: top + box.height, range: Math.min(viewport * .78, box.height * .5) };
      });
      schedule();
    }

    const observer = new ResizeObserver(measure);
    slots.forEach(slot => observer.observe(slot));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    preference.addEventListener("change", measure);
    measure();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      preference.removeEventListener("change", measure);
    };
  }, []);

  return <div ref={root} className={styles.stack}>{Children.map(children, child =>
    <div className={styles.slot}>{child}</div>
  )}</div>;
}
