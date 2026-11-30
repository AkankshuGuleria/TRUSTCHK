"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Inbox, X } from "lucide-react";
import { scamTypeLabel } from "@/lib/data/sample";
import { relativeTime } from "@/lib/utils";

export type PendingReport = { id: string; title: string; description: string; scamType: string; organisation?: string; domain?: string; evidenceUrl?: string; createdAt: string };

export function ModerationQueue({ initial, endpoint = "/api/reports" }: { initial: PendingReport[]; endpoint?: string }) {
  const [items, setItems] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const decide = async (id: string, status: "approved" | "rejected") => {
    setBusy(id);
    setError(null);
    try {
      const res = await fetch(`${endpoint}/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      setItems((list) => list.filter((r) => r.id !== id));
    } catch {
      setError("Could not save that decision. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  if (!items.length)
    return (
      <div className="rounded-4xl border border-dashed border-white/10 p-12 text-center">
        <Inbox className="mx-auto size-8 text-fg-dim" aria-hidden />
        <p className="mt-3 font-medium text-fg">Queue is clear</p>
        <p className="mt-1 text-sm text-fg-dim">New reports will appear here for review.</p>
      </div>
    );

  return (
    <div>
      {error ? (
        <p role="alert" className="mb-4 rounded-2xl bg-risk-high/10 p-4 text-sm text-risk-high ring-1 ring-risk-high/25">
          {error}
        </p>
      ) : null}
      <ul className="flex flex-col gap-3">
        <AnimatePresence initial={false}>
          {items.map((r) => (
            <motion.li key={r.id} layout exit={{ opacity: 0, x: 40 }} className="rounded-3xl border border-white/[0.07] bg-ink-850 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="rounded-full bg-ember/10 px-3 py-1 font-medium text-ember-soft ring-1 ring-ember/25">{scamTypeLabel(r.scamType)}</span>
                <span className="text-fg-dim">{relativeTime(r.createdAt)}</span>
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-fg">{r.title}</h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-fg-muted">{r.description}</p>
              {r.organisation || r.domain ? <p className="mt-3 text-xs text-fg-dim">{[r.organisation, r.domain].filter(Boolean).join(", ")}</p> : null}
              {r.evidenceUrl && /^https?:\/\//i.test(r.evidenceUrl) ? <a className="mt-3 block break-all text-mint underline" href={r.evidenceUrl} target="_blank" rel="noopener noreferrer">Review evidence: {r.evidenceUrl}</a> : null}
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  disabled={busy === r.id}
                  onClick={() => decide(r.id, "approved")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-mint/15 px-4 py-2 text-sm font-medium text-mint ring-1 ring-mint/30 hover:bg-mint/25 disabled:opacity-50"
                >
                  <Check className="size-4" aria-hidden /> Approve
                </button>
                <button
                  type="button"
                  disabled={busy === r.id}
                  onClick={() => decide(r.id, "rejected")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-risk-high/10 px-4 py-2 text-sm font-medium text-risk-high ring-1 ring-risk-high/25 hover:bg-risk-high/20 disabled:opacity-50"
                >
                  <X className="size-4" aria-hidden /> Reject
                </button>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
