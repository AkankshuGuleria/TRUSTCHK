"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Terminal } from "lucide-react";
import styles from "./scan-terminal.module.css";

const samples = [
  { file: "offer.eml", lines: ["Reading sender metadata", "Comparing reply-to domain", "Locating payment requests", "Writing evidence summary"] },
  { file: "award.txt", lines: ["Reading scholarship notice", "Locating application link", "Checking fee language", "Writing evidence summary"] },
  { file: "message.txt", lines: ["Reading message body", "Extracting embedded links", "Checking urgency cues", "Writing evidence summary"] },
];
const ticksPerScan = 100;

export function ScanTerminal({ paused, toggle }: { paused: boolean; toggle: () => void }) {
  const frame = useRef<HTMLElement>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let visible = false;
    let timer: number | undefined;
    const sync = () => {
      window.clearInterval(timer);
      if (!paused && visible && !document.hidden) {
        timer = window.setInterval(() => setTick(t => (t + 1) % (ticksPerScan * samples.length)), 95);
      }
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(frame.current!);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearInterval(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [paused]);
  const sample = samples[Math.floor(tick / ticksPerScan)];
  const phase = tick % ticksPerScan;
  const progress = Math.min(100, Math.max(0, Math.round((phase - 18) * 100 / 70)));
  const command = "scan " + sample.file;
  return <div className={styles.stage} onPointerMove={event => {
    if (paused || event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--yaw", ((event.clientX - box.left) / box.width * 16 - 8) + "deg");
    event.currentTarget.style.setProperty("--pitch", (4 - (event.clientY - box.top) / box.height * 8) + "deg");
  }} onPointerLeave={event => { event.currentTarget.style.removeProperty("--yaw"); event.currentTarget.style.removeProperty("--pitch"); }}>
    <div className={styles.machine}><figure ref={frame} className={styles.shell} aria-label="Animated demonstration of a TrustCheck scan">
    <figcaption className={styles.title}><Terminal size={16} aria-hidden="true" />trustcheck / demo
      <button className="tc-action tc-icon" type="button" aria-label={paused ? "Play animation" : "Pause animation"} onClick={toggle}>
        {paused ? <Play size={15}/> : <Pause size={15}/>}
      </button>
    </figcaption>
    <div className={styles.screen} aria-hidden="true">
      <div className={styles.command}><b>tc:~ $</b> {command.slice(0, phase + 1)}<span className={styles.cursor} style={{ opacity: phase % 10 < 5 ? 1 : 0 }} /></div>
      <div className={styles.log}>{sample.lines.map((line, index) => {
        const start = 19 + index * 17;
        return <div key={index} style={{ visibility: phase >= start ? "visible" : "hidden" }}>
          <span>{phase >= start + 12 ? "[ok]" : "[..]"}</span>{line}
        </div>;
      })}</div>
      <div className={styles.status}><span>{progress === 100 ? "Scan complete" : "Scanning"}<span className={styles.dots}>{progress < 100 && ".".repeat(1 + Math.floor(phase / 4) % 3)}</span></span><span>{progress}%</span></div>
      <div className={styles.track}><div style={{ transform: `scaleX(${progress / 100})` }} /></div>
    </div>
  </figure>
    <div className={styles.deck} aria-hidden="true"><div className={styles.keys}>{Array.from({ length: 38 }, (_, i) => <i key={i} />)}</div></div>
    </div></div>;
}


