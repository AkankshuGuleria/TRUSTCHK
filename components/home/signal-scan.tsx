"use client";

import { useEffect, useRef } from "react";

/** A ridged torus scanned in cross-section, projected from model space. */
export function SignalScan({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const rings = Array.from({ length: 112 }, (_, i) => {
      const u = i * 2 * Math.PI / 112;
      return Array.from({ length: 81 }, (_, j) => {
        const v = j * Math.PI / 40;
        const twist = v + 2 * u;
        const tube = .32 + .08 * Math.cos(3 * twist);
        const r = .71 + tube * Math.cos(v);
        return [r * Math.cos(u), r * Math.sin(u), tube * Math.sin(v) + .22 * Math.sin(3 * u)];
      });
    });
    let width = 0, height = 0, frame = 0, phase = 0, last = 0;
    let px = 0, py = 0, yaw = 0, pitch = 0, visible = true;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function paint(now: number) {
      if (!canvas || !ctx) return;
      frame = 0;
      const moving = !paused && !reduced.matches;
      if (moving && last) phase += Math.min(now - last, 40) * .00023;
      last = now;
      yaw += ((moving ? px : 0) - yaw) * .07;
      pitch += ((moving ? py : 0) - pitch) * .07;
      const a = phase + yaw * .33, b = .86 + pitch * .20;
      const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      const size = Math.min(width, height) * .395;
      ctx.clearRect(0, 0, width, height);
      ctx.lineJoin = "round";
      const order = rings.map((points, i) => ({points,i,depth: points[0][0]*sa + points[0][1]*ca})).sort((l,r)=>l.depth-r.depth);
      for (const { points, i, depth } of order) {
        ctx.beginPath();
        for (let j=0; j<points.length; j++) {
          const [x,y,z] = points[j];
          const across = x*ca-y*sa, along = x*sa+y*ca;
          const up = along*cb-z*sb, distance = along*sb+z*cb;
          const scale = size / (1-distance*.14);
          const sx = width/2 + (across*.96+up*.28)*scale;
          const sy = height/2 + (up*.96-across*.28)*scale;
          if (j===0) ctx.moveTo(sx,sy); else ctx.lineTo(sx,sy);
        }
        const light = Math.min(1,Math.max(0,(depth+1.1)/2.2));
        const hot = Math.cos(i*Math.PI/56-phase*1.8) > .86;
        ctx.strokeStyle = hot ? `rgba(255,165,106,${.4+.58*light})` : `rgba(${80+Math.round(110*light)},${124+Math.round(94*light)},255,${.22+.72*light})`;
        ctx.lineWidth = .65+light*.95;
        ctx.stroke();
      }
      if (moving && visible && !document.hidden) frame = requestAnimationFrame(paint);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !document.hidden) frame = requestAnimationFrame(paint);
    }
    const resize = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width; height = rect.height;
      const dpr = Math.min(devicePixelRatio, 1.6);
      canvas.width = Math.round(width*dpr); canvas.height = Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0); refresh();
    });
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); });
    const pointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      px = (e.clientX-rect.left)/rect.width*2-1; py = (e.clientY-rect.top)/rect.height*2-1;
    };
    const reset = () => {px=0; py=0;};
    resize.observe(canvas); observer.observe(canvas);
    canvas.addEventListener("pointermove",pointer); canvas.addEventListener("pointerleave",reset);
    reduced.addEventListener("change",refresh); document.addEventListener("visibilitychange",refresh);
    return () => {
      resize.disconnect(); observer.disconnect(); cancelAnimationFrame(frame);
      canvas.removeEventListener("pointermove",pointer); canvas.removeEventListener("pointerleave",reset);
      reduced.removeEventListener("change",refresh); document.removeEventListener("visibilitychange",refresh);
    };
  }, [paused]);
  return <canvas ref={ref} aria-hidden="true" style={{display:"block",width:"100%",height:"100%"}} />;
}
