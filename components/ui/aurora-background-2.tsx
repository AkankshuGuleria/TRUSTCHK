"use client";

import { useEffect, useRef } from "react";
import type { AnimationItem } from "lottie-web";
import styles from "./aurora-background.module.css";

function InteractiveWash({ paused }: { paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phase = useRef(0);
  const pointer = useRef({ x: 0.65, y: 0.48, targetX: 0.65, targetY: 0.48 });

  useEffect(() => {
    const canvas = canvasRef.current!;
    const hero = canvas.closest("section");
    const ctx = canvas.getContext("2d");
    if (!hero || !ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let frame = 0;
    let last = 0;
    const p = pointer.current;

    function paint() {
      if (!ctx) return;
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const t = phase.current;
      function bloom(x: number, y: number, radius: number, color: string) {
        if (!ctx) return;
        const gradient = ctx.createRadialGradient(x*w, y*h, 0, x*w, y*h, radius*Math.max(w,h));
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, "transparent");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);
      }
      const sway = reduced.matches ? 0 : Math.sin(t) * 0.14;
      bloom(0.18 + (1-p.x)*0.24 + sway, 0.28 + p.y*0.25, 0.65, "rgba(20,134,178,.52)");
      bloom(p.x + sway, p.y, 0.48, `hsla(${245 + 48*Math.sin(t)},78%,60%,.58)`);
      bloom(0.94 - p.x*0.19, 0.65 - sway, 0.56, "rgba(188,69,113,.44)");
    }
    function animate(now: number) {
      frame = requestAnimationFrame(animate);
      if (last && now-last < 32) return;
      const dt = last ? Math.min((now-last)/1000, 0.1) : 0;
      last = now;
      phase.current += dt * (reduced.matches ? 0.17 : 0.34);
      const follow = reduced.matches ? 1 : 1-Math.exp(-7*dt);
      p.x += (p.targetX-p.x)*follow;
      p.y += (p.targetY-p.y)*follow;
      paint();
    }
    const sync = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !paused && !document.hidden) frame = requestAnimationFrame(animate);
    };
    const point = (event: PointerEvent) => {
      if (paused) return;
      const r = canvas.getBoundingClientRect();
      p.targetX = Math.max(0, Math.min(1, (event.clientX-r.left)/r.width));
      p.targetY = Math.max(0, Math.min(1, (event.clientY-r.top)/r.height));
    };
    const resize = new ResizeObserver(() => {
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(256*r.width/Math.max(r.width,r.height,1)));
      canvas.height = Math.max(1, Math.round(256*r.height/Math.max(r.width,r.height,1)));
      paint();
    });
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    resize.observe(hero);
    observer.observe(hero);
    hero.addEventListener("pointermove", point, { passive: true });
    hero.addEventListener("pointerdown", point, { passive: true });
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      hero.removeEventListener("pointermove", point);
      hero.removeEventListener("pointerdown", point);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [paused]);
  return <canvas className={styles.field} ref={canvasRef} />;
}

export default function AuroraBackground({ paused = false, interactive = false }: { paused?: boolean; interactive?: boolean }) {
  return <div className={styles.aurora} data-paused={paused} aria-hidden="true">
    <div className={styles.wash} />
    {interactive ? <InteractiveWash paused={paused}/> : <><div className={styles.light} /><div className={styles.light} /></>}
  </div>;
}

export function AuroraAnimation({ paused }: { paused: boolean }) {
  const container = useRef<HTMLDivElement>(null);
  const playback = useRef({ paused, sync: () => {} });

  useEffect(() => {
    const el = container.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let disposed = false;
    let requested = false;
    let animation: AnimationItem | undefined;
    const sync = () => {
      if (!animation) return;
      if (media.matches) animation.goToAndStop(24, true);
      else if (visible && !document.hidden && !playback.current.paused) animation.play();
      else animation.pause();
    };
    playback.current.sync = sync;
    const observer = new IntersectionObserver(async ([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !requested) {
        requested = true;
        const { default: player } = await import("lottie-web/build/player/lottie_light");
        if (disposed) return;
        animation = player.loadAnimation({ container: el, renderer: "svg", loop: true,
          autoplay: false, path: "/media/aurora-animation.json" });
        animation.addEventListener("DOMLoaded", sync);
      }
      sync();
    });
    observer.observe(el);
    media.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      disposed = true;
      observer.disconnect();
      media.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      animation?.destroy();
    };
  }, []);

  useEffect(() => {
    playback.current.paused = paused;
    playback.current.sync();
  }, [paused]);
  return <div ref={container} className={styles.animation} aria-hidden="true" />;
}

