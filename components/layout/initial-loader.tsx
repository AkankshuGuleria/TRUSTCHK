"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import styles from "./page-loader.module.css";

export function InitialLoader() {
  const pathname = usePathname();
  const committed = useRef(pathname);
  const started = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const [hydrated, setHydrated] = useState(false);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    setHydrated(true);
    const start = (event: Event) => {
      if ((event as CustomEvent<string>).detail === committed.current) return;
      window.clearTimeout(timer.current);
      started.current = performance.now();
      setVisible(true);
      // A cancelled navigation may never publish a new pathname.
      timer.current = window.setTimeout(() => setVisible(false), 10000);
    };
    window.addEventListener("trustcheck:navigate", start);
    return () => {
      window.removeEventListener("trustcheck:navigate", start);
      window.clearTimeout(timer.current);
    };
  }, []);
  useEffect(() => {
    const first = started.current === 0;
    committed.current = pathname;
    if (first) started.current = performance.now();
    const finish = () => {
      window.clearTimeout(timer.current);
      const minimum = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : first ? 850 : 380;
      timer.current = window.setTimeout(() => setVisible(false), Math.max(0, minimum - (performance.now() - started.current)));
    };
    if (first && document.readyState !== "complete") {
      window.addEventListener("load", finish, { once: true });
      timer.current = window.setTimeout(finish, 3500);
    } else finish();
    return () => window.removeEventListener("load", finish);
  }, [pathname]);
  return <>
    <div id="page-curtain" className={styles.curtain} data-hydrated={hydrated} data-visible={visible} aria-hidden={!visible} role="status">
      <div className={styles.stack} aria-hidden="true"><i/><i/><i/></div>
      <span>Loading TrustCheck</span>
    </div>
    <noscript><style>{`#page-curtain{display:none}`}</style></noscript>
  </>;
}

