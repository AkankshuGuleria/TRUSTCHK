"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import AuroraBackground, { AuroraAnimation } from "@/components/ui/aurora-background-2";
import { PanelStack } from "./panel-stack";
import { EvidenceScene } from "./evidence-scene";
import { ScanTerminal } from "./scan-terminal";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, FileSearch2, MessageCircle, Sparkles } from "lucide-react";
import { Reveal } from "@/components/fx/reveal";
import { CATEGORIES } from "@/lib/data/categories";
import styles from "./overview-page.module.css";

const GROUPS = [
  { title: "Messages & links", keys: ["email", "message", "website"] },
  { title: "Work & organisations", keys: ["company", "job", "internship"] },
  { title: "Education & awards", keys: ["scholarship", "training", "course"] },
];

const LABELS: Record<string, string> = {
  email: "Suspicious email",
  message: "Text or chat message",
  website: "Website or link",
  company: "Company",
  job: "Job offer or offer letter",
  internship: "Internship",
  scholarship: "Scholarship",
  training: "Training programme",
  course: "Course or certificate",
};

export default function OverviewPage() {
  const [paused, setPaused] = useState(false);
  const film = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const video = film.current!;
    let visible = false;
    const sync = () => {
      if (paused || media.matches || !visible || document.hidden) video.pause();
      else video.play().catch(() => {});
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(video);
    media.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [paused]);
  return (
    <PanelStack>
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.videoWrap} aria-hidden="true">
          <video ref={film} className={styles.video} muted loop playsInline poster="/media/trustcheck-hero-poster.webp" preload="metadata">
            <source src="/media/trustcheck-hero.mp4" type="video/mp4" />
          </video>
        </div>
        <div className={styles.heroShade} aria-hidden="true" />
        <AuroraBackground interactive  paused={paused} />
        <div className={styles.heroContent}>
          <div className={styles.heroCopy}>
            
            <h1 id="home-title">Check before <em>you trust.</em></h1>
            <p className={styles.lede}>
              Check a message, job offer or scholarship before you send money or share your details.
            </p>
            <div className={styles.heroActions}>
              <Link className="tc-action tc-primary tc-hero-action" href="/verify">
                Run a check <ArrowUpRight size={19} aria-hidden="true" />
              </Link>
              <a className="tc-action tc-secondary tc-hero-action" href="#how-it-works">
                See how it works <ArrowDown size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
          <ScanTerminal paused={paused} toggle={() => setPaused(value => !value)} />
        </div>
        
      </section>

      <section id="how-it-works" className={styles.story} aria-labelledby="story-title">
        <div className={styles.sectionInner}>
          <Reveal className={styles.storyIntro}>
            
            <h2 id="story-title">A convincing claim is still a claim.</h2>
            <p>TrustCheck helps you inspect the details before you send money, documents or a reply. You get a reasoned result and the next question to ask.</p>
          </Reveal>
          <EvidenceScene />
        </div>
      </section>

      <section className={styles.method} aria-labelledby="method-title">
        <div className={styles.sectionInner}>
          <h2 id="method-title">From message to next step</h2>
          <div className={styles.storySteps}>
            <Reveal className={styles.storyStep} delay={0.05}>
              <span className={styles.stepIndex}>01</span><FileSearch2 aria-hidden="true" />
              <div><h3>Bring what you received</h3><p>Paste the message, link or offer details into the matching check. Add only what you have.</p></div>
            </Reveal>
            <Reveal className={styles.storyStep} delay={0.12}>
              <span className={styles.stepIndex}>02</span><Sparkles aria-hidden="true" />
              <div><h3>Read the signals</h3><p>See the warning signs, available sources and gaps in the evidence together.</p></div>
            </Reveal>
            <Reveal className={styles.storyStep} delay={0.19}>
              <span className={styles.stepIndex}>03</span><MessageCircle aria-hidden="true" />
              <div><h3>Decide what to do next</h3><p>Use a specific next step. Discuss the wider pattern with members if it could help others.</p></div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className={styles.services} aria-labelledby="services-title">
        <div className={styles.sectionInner}>
          <Reveal className={styles.servicesHead}>
            <div><h2 id="services-title">What are you checking?</h2></div>
            <p>Choose the closest match. Every path opens the same private verification workspace with fields suited to what you received.</p>
          </Reveal>
          <div className={styles.serviceGroups}>
            {GROUPS.map((group, index) => (
              <Reveal key={group.title} className={styles.serviceGroup} delay={index * 0.08}>
                <h3>{group.title}</h3>
                <div>
                  {group.keys.map((key) => {
                    const category = CATEGORIES.find((item) => item.value === key);
                    if (!category) return null;
                    return <Link className={styles.serviceLink} href={`/verify?category=${key}`} key={key}>
                      <span><strong>{LABELS[key]}</strong><small>{category.short}</small></span><ArrowUpRight size={19} aria-hidden="true" />
                    </Link>;
                  })}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.closing} aria-labelledby="closing-title">
        <AuroraBackground paused={paused} />
        <div className={styles.closingContent}>
          
          <Reveal><AuroraAnimation paused={paused} /></Reveal>
          <Reveal delay={0.18}><h2 id="closing-title">The next move is yours.<br /><em>Make it informed.</em></h2></Reveal>
          <Reveal delay={0.32} className={styles.closingActions}>
            <Link className="tc-action tc-primary tc-hero-action" href="/verify">Run a check <ArrowRight size={19} aria-hidden="true" /></Link>
            <Link className="tc-action tc-secondary tc-hero-action" href="/community">Talk with the community <ArrowUpRight size={17} aria-hidden="true" /></Link>
            <button className={`tc-action tc-icon ${styles.motionButton}`} aria-label={paused ? "Play aurora animation" : "Pause aurora animation"} onClick={() => setPaused(!paused)}>{paused ? <Play size={16} /> : <Pause size={16} />}</button>
          </Reveal>
        </div>
      </section>
    </PanelStack>
  );
}
