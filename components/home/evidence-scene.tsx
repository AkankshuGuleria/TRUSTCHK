"use client";

import { useEffect, useRef } from "react";
import { BriefcaseBusiness, GraduationCap, Mail, Package } from "lucide-react";
import styles from "./evidence-scene.module.css";

const examples = [
  { title: "The equipment deposit", kind: "Job offer", icon: BriefcaseBusiness,
    excerpt: "Welcome to the team. To release your laptop, ", flag: "pay the refundable deposit before onboarding",
    advice: "Look up the employer’s hiring team independently and ask whether the equipment request came from them." },
  { title: "The unclaimed award", kind: "Scholarship", icon: GraduationCap,
    excerpt: "Your scholarship has been approved. ", flag: "Send a processing fee to reserve your award",
    advice: "Find the award on the provider’s official scholarship page and compare the published application terms." },
  { title: "The mailbox deadline", kind: "Suspicious email", icon: Mail,
    excerpt: "Your student inbox closes tonight. ", flag: "Reply with your one-time code to keep access",
    advice: "Keep the code private. Open your school’s account portal directly to check for security notices." },
  { title: "The missed delivery", kind: "Text message", icon: Package,
    excerpt: "We couldn’t deliver your parcel. ", flag: "Use this payment link to book another attempt",
    advice: "Check the tracking number in your original order or the courier’s official app before paying anything." },
];

export function EvidenceScene() {
  const grid = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const cards = Array.from(grid.current!.children) as HTMLElement[];
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const draw = () => {
      frame = 0;
      const height = window.innerHeight;
      const positions = cards.map(card => card.getBoundingClientRect().top);
      cards.forEach((card, index) => {
        const entry = Math.min(1, Math.max(0, (positions[index] - height * .32) / (height * .65)));
        const angle = reduced.matches ? 3 : 18;
        card.style.setProperty("--pitch", entry * angle + "deg");
        card.style.setProperty("--yaw", entry * angle * (index % 2 ? -.55 : .55) + "deg");
      });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };
    draw();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
    };
  }, []);
  return <section className={styles.collection} aria-labelledby="examples-title">
    <h3 id="examples-title">Four fictional offers and messages</h3>
    <div className={styles.grid} ref={grid}>
      {examples.map(({ title, kind, icon: Icon, excerpt, flag, advice }) => (
        <div className={styles.stage} key={title}>
          <article className={styles.card}>
            <div className={styles.kind}><Icon size={18} aria-hidden="true" />{kind}</div>
            <h4>{title}</h4>
            <blockquote>“{excerpt}<mark>{flag}</mark>.”</blockquote>
            <p><strong>How to check</strong>{advice}</p>
          </article>
        </div>
      ))}
    </div>
  </section>;
}
