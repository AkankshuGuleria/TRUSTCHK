"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ArrowUpRight, Plus } from "lucide-react";
import styles from "./kinetic-navigation.module.css";

type Destination = { href: string; label: string };

export function KineticNavigation({ items, brand, actions }: {
  items: Destination[];
  brand: ReactNode;
  actions: ReactNode;
}) {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const sequence = useRef<gsap.core.Timeline | null>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [shape, setShape] = useState(0);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 20);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  useLayoutEffect(() => {
    const element = dialog.current!;
    gsap.registerPlugin(CustomEase);
    const context = gsap.context(() => {
      sequence.current = gsap.timeline({ paused: true, defaults: {
        ease: CustomEase.create("kineticMenu", "0.65,0.01,0.05,0.99"),
      }, onReverseComplete: () => element.close() })
        .from("[data-scrim]", { opacity: 0, duration: 0.45 }, 0)
        .from("[data-layer]", { scaleY: 0, transformOrigin: "center top", duration: 1.05, stagger: 0.08, ease: "power2.inOut" }, 0)
        .from("[data-content]", { clipPath: "inset(0 0 100% 0)", duration: 1.05, ease: "power2.inOut" }, 0.16)
        .from("[data-link]", { y: -18, opacity: 0, duration: 0.48, stagger: 0.10, ease: "power2.out" }, 0.50)
        .from("[data-fade]", { opacity: 0, duration: 0.42 }, 0.78);
    }, element);
    return () => { context.revert(); };
  }, []);

  useLayoutEffect(() => {
    const element = dialog.current!;
    const animation = sequence.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (open) {
      setShape(0);
      element.showModal();
      if (reduced) animation.progress(1).pause();
      else animation.timeScale(1).play();
    } else if (element.open) {
      if (reduced || animation.progress() === 0) element.close();
      else animation.timeScale(2.6).reverse();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [open]);

  const toggleContents = (closing: boolean) => (
    <><span className={styles.mask}><span className={styles.labels} data-closing={closing}><span>Menu</span><span>Close</span></span></span>
      <Plus aria-hidden="true" size={19} className={styles.plus} data-closing={closing} /></>
  );

  return <>
    <header className={`merged-header fixed inset-x-0 top-0 z-header ${scrolled ? "merged-header-scrolled" : ""}`}>
      <div className={styles.bar}>{brand}<div className={styles.tools}>
        <div className={styles.desktopActions}>{actions}</div>
        <button ref={trigger} className={`tc-action tc-quiet ${styles.toggle}`} aria-label="Open menu" aria-haspopup="dialog" aria-expanded={open}
          aria-controls="kinetic-menu" onClick={() => setOpen(true)}>{toggleContents(false)}</button>
      </div></div>
    </header>
    <dialog id="kinetic-menu" ref={dialog} className={styles.dialog} aria-label="Navigation menu"
      onCancel={event => { event.preventDefault(); setOpen(false); }}
      onClose={() => trigger.current?.focus({ preventScroll: true })}>
      <div className={styles.scrim} data-scrim onClick={() => setOpen(false)} />
      <div className={styles.drawer}>
        <div className={styles.layers} aria-hidden="true"><i data-layer/><i data-layer/><i data-layer/></div>
        <div className={styles.art} data-fade aria-hidden="true" data-shape={shape}>
<svg className="bg-shape bg-shape-1" viewBox="0 0 400 400" fill="none">
                  <circle className="shape-element" cx="80" cy="120" r="40" fill="rgba(99,102,241,0.15)" />
                  <circle className="shape-element" cx="300" cy="80" r="60" fill="rgba(139,92,246,0.12)" />
                  <circle className="shape-element" cx="200" cy="300" r="80" fill="rgba(236,72,153,0.1)" />
                  <circle className="shape-element" cx="350" cy="280" r="30" fill="rgba(99,102,241,0.15)" />
                </svg>
<svg className="bg-shape bg-shape-2" viewBox="0 0 400 400" fill="none">
                  <path
                    className="shape-element"
                    d="M0 200 Q100 100, 200 200 T 400 200"
                    stroke="rgba(99,102,241,0.2)"
                    strokeWidth="60"
                    fill="none"
                  />
                  <path
                    className="shape-element"
                    d="M0 280 Q100 180, 200 280 T 400 280"
                    stroke="rgba(139,92,246,0.15)"
                    strokeWidth="40"
                    fill="none"
                  />
                </svg>
<svg className="bg-shape bg-shape-3" viewBox="0 0 400 400" fill="none">
                  <circle className="shape-element" cx="50" cy="50" r="8" fill="rgba(99,102,241,0.3)" />
                  <circle className="shape-element" cx="150" cy="50" r="8" fill="rgba(139,92,246,0.3)" />
                  <circle className="shape-element" cx="250" cy="50" r="8" fill="rgba(236,72,153,0.3)" />
                  <circle className="shape-element" cx="350" cy="50" r="8" fill="rgba(99,102,241,0.3)" />
                  <circle className="shape-element" cx="100" cy="150" r="12" fill="rgba(139,92,246,0.25)" />
                  <circle className="shape-element" cx="200" cy="150" r="12" fill="rgba(236,72,153,0.25)" />
                  <circle className="shape-element" cx="300" cy="150" r="12" fill="rgba(99,102,241,0.25)" />
                  <circle className="shape-element" cx="50" cy="250" r="10" fill="rgba(236,72,153,0.3)" />
                  <circle className="shape-element" cx="150" cy="250" r="10" fill="rgba(99,102,241,0.3)" />
                  <circle className="shape-element" cx="250" cy="250" r="10" fill="rgba(139,92,246,0.3)" />
                  <circle className="shape-element" cx="350" cy="250" r="10" fill="rgba(236,72,153,0.3)" />
                  <circle className="shape-element" cx="100" cy="350" r="6" fill="rgba(99,102,241,0.3)" />
                  <circle className="shape-element" cx="200" cy="350" r="6" fill="rgba(139,92,246,0.3)" />
                  <circle className="shape-element" cx="300" cy="350" r="6" fill="rgba(236,72,153,0.3)" />
                </svg>
<svg className="bg-shape bg-shape-4" viewBox="0 0 400 400" fill="none">
                  <path
                    className="shape-element"
                    d="M100 100 Q150 50, 200 100 Q250 150, 200 200 Q150 250, 100 200 Q50 150, 100 100"
                    fill="rgba(99,102,241,0.12)"
                  />
                  <path
                    className="shape-element"
                    d="M250 200 Q300 150, 350 200 Q400 250, 350 300 Q400 250, 350 300 Q300 350, 250 300 Q200 250, 250 200"
                    fill="rgba(236,72,153,0.1)"
                  />
                </svg>
<svg className="bg-shape bg-shape-5" viewBox="0 0 400 400" fill="none">
                  <line className="shape-element" x1="0" y1="100" x2="300" y2="400" stroke="rgba(99,102,241,0.15)" strokeWidth="30" />
                  <line className="shape-element" x1="100" y1="0" x2="400" y2="300" stroke="rgba(139,92,246,0.12)" strokeWidth="25" />
                  <line className="shape-element" x1="200" y1="0" x2="400" y2="200" stroke="rgba(236,72,153,0.1)" strokeWidth="20" />
                </svg>
        </div>
        <div className={styles.content} data-content>
          <button className={`tc-action tc-quiet ${styles.toggle}`} aria-label="Close menu" onClick={() => setOpen(false)}>{toggleContents(open)}</button>
          <nav aria-label="Primary">
            <ul>{[{ href: "/", label: "Home" }, ...items].map((item, index) => (
              <li key={item.href}><Link href={item.href} data-link aria-current={pathname === item.href ? "page" : undefined}
                onMouseEnter={() => setShape(index)} onFocus={() => setShape(index)} onClick={() => setOpen(false)}>
                {item.label}<ArrowUpRight aria-hidden="true" />
              </Link></li>
            ))}</ul>
          </nav>
          <div className={styles.actions} data-fade onFocus={() => setShape(4)} onMouseEnter={() => setShape(4)}
            onClick={event => { if ((event.target as Element).closest("a")) setOpen(false); }}>{actions}</div>
        </div>
      </div>
    </dialog>
  </>;
}

