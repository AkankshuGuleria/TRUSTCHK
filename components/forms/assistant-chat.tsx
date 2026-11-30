"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, Bot, Link2, RotateCcw, User } from "lucide-react";
import { RiskBadge } from "@/components/ui/badges";
import type { RiskLevel } from "@/lib/verification/engine";
import { cn } from "@/lib/utils";

type Msg = {
  role: "user" | "assistant";
  content: string;
  sources?: { title: string; href: string }[];
  engine?: { riskLevel: RiskLevel; riskScore: number };
};

const WELCOME: Msg = {
  role: "assistant",
  content:
    "Hi. Paste a suspicious message, email or link and I will check it for scam signals. You can also ask about a company or how to verify an offer.",
};

const SUGGESTIONS = [
  "Congratulations, you are selected! Pay the Rs 1,999 kit fee on WhatsApp today.",
  "What does TrustCheck know about Quillmark Learning?",
  "How do I check if a certificate is real?",
  "Is an unpaid internship a scam?",
];

/** Only allow internal links from the API to become anchors. */
const safeHref = (href: string) => (href.startsWith("/") && !href.startsWith("//") ? href : "/");

export function AssistantChat() {
  const [messages, setMessages] = useState<Msg[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [mode, setMode] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  const send = async (text: string) => {
    const message = text.trim().slice(0, 2000);
    if (!message || sending) return;
    const history = messages.filter((m) => m !== WELCOME).slice(-10).map(({ role, content }) => ({ role, content: content.slice(0, 4000) }));
    setMessages((m) => [...m, { role: "user", content: message }]);
    setInput("");
    setSending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message, history }),
      });
      const data = (await res.json().catch(() => ({}))) as { reply?: string; sources?: Msg["sources"]; engine?: Msg["engine"]; mode?: string; error?: string };
      if (!res.ok || !data.reply) {
        const fallback = res.status === 429 ? "You are sending messages quickly. Please wait a few seconds." : data.error ?? "Something went wrong. Please try again.";
        setMessages((m) => [...m, { role: "assistant", content: fallback }]);
      } else {
        setMode(data.mode ?? null);
        setMessages((m) => [...m, { role: "assistant", content: data.reply!, sources: data.sources, engine: data.engine }]);
      }
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "Network error. Please try again." }]);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(input);
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send(input);
    }
  };

  return (
    <div className="glass-strong relative flex h-[min(78vh,760px)] flex-col overflow-hidden rounded-4xl">
      <div className="pointer-events-none absolute -left-32 -top-32 size-96 rounded-full bg-plasma/20 blur-3xl" aria-hidden />
      <div className="relative flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="relative grid size-10 place-items-center rounded-2xl bg-tri-mix text-ink-950 shadow-clay-sm">
            <Bot className="size-5" aria-hidden />
          </span>
          <div>
            <p className="font-medium text-fg">TrustCheck assistant</p>
            <p className="text-xs text-fg-dim">{mode === "llm" ? "AI answers grounded in platform data" : "Grounded answers from the verification engine"}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMessages([WELCOME])}
          className="grid size-10 place-items-center rounded-full text-fg-muted hover:bg-white/5 hover:text-fg"
          aria-label="Start a new conversation"
        >
          <RotateCcw className="size-4" />
        </button>
      </div>

      <div ref={listRef} className="relative flex-1 space-y-5 overflow-y-auto px-4 py-6 md:px-6" aria-live="polite" aria-label="Conversation" data-lenis-prevent>
        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              className={cn("flex gap-3", m.role === "user" && "flex-row-reverse")}
            >
              <span
                className={cn("mt-1 grid size-8 shrink-0 place-items-center rounded-full", m.role === "user" ? "bg-white/10 text-fg" : "bg-plasma/20 text-plasma-soft")}
                aria-hidden
              >
                {m.role === "user" ? <User className="size-4" /> : <Bot className="size-4" />}
              </span>
              <div className={cn("max-w-[85%] rounded-3xl px-5 py-4", m.role === "user" ? "rounded-tr-lg bg-tri-mix-soft text-fg ring-1 ring-white/10" : "rounded-tl-lg bg-ink-900/80 ring-1 ring-white/[0.06]")}>
                <span className="sr-only">{m.role === "user" ? "You said:" : "Assistant said:"}</span>
                {m.engine && m.engine.riskLevel !== "insufficient" ? <RiskBadge level={m.engine.riskLevel} className="mb-3" /> : null}
                <p className="whitespace-pre-line text-[15px] leading-relaxed text-fg">{m.content}</p>
                {m.sources?.length ? (
                  <ul className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.06] pt-3">
                    {m.sources.map((s) => (
                      <li key={s.href + s.title}>
                        <Link href={safeHref(s.href)} className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs text-fg-muted ring-1 ring-white/10 hover:text-fg">
                          <Link2 className="size-3" aria-hidden /> {s.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {sending ? (
          <div className="flex items-center gap-3" role="status">
            <span className="grid size-8 place-items-center rounded-full bg-plasma/20 text-plasma-soft" aria-hidden>
              <Bot className="size-4" />
            </span>
            <span className="flex gap-1 rounded-full bg-ink-900/80 px-4 py-3 ring-1 ring-white/[0.06]">
              <span className="sr-only">Assistant is thinking</span>
              {[0, 1, 2].map((d) => (
                <motion.span key={d} className="size-1.5 rounded-full bg-fg-muted" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: d * 0.15 }} />
              ))}
            </span>
          </div>
        ) : null}

        {messages.length === 1 ? (
          <div className="grid gap-2 pt-2 sm:grid-cols-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" onClick={() => void send(s)} className="rounded-2xl bg-white/[0.03] p-4 text-left text-sm text-fg-muted ring-1 ring-white/[0.07] transition-colors hover:bg-white/[0.07] hover:text-fg">
                {s}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <form onSubmit={onSubmit} className="relative border-t border-white/[0.06] p-3 md:p-4">
        <label htmlFor="chat-input" className="sr-only">
          Message the assistant
        </label>
        <div className="flex items-end gap-2 rounded-3xl bg-ink-900 p-2 shadow-neu ring-1 ring-white/[0.07] focus-within:ring-mint/50">
          <textarea
            ref={inputRef}
            id="chat-input"
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKey}
            maxLength={2000}
            placeholder="Paste a message or ask a question"
            className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2.5 text-[15px] text-fg placeholder:text-fg-dim focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-tri-mix text-ink-950 shadow-clay-sm transition-transform active:scale-95 disabled:opacity-40"
            aria-label="Send message"
          >
            <ArrowUp className="size-5" />
          </button>
        </div>
        <p className="mt-2 px-2 text-[11px] text-fg-dim">Never share passwords, OTPs or card numbers. Conversations are not stored.</p>
      </form>
    </div>
  );
}
