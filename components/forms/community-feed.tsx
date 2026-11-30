"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, LoaderCircle, MessageCircle, Search } from "lucide-react";
import type { CommunityPost, ScamRecord } from "@/lib/data/sample";
import { relativeTime, cn } from "@/lib/utils";
import { scamTypeLabel } from "@/lib/data/sample";

const TABS = [
  { value: "all", label: "Everything" },
  { value: "reports", label: "Scam reports" },
  { value: "experience", label: "Experiences" },
  { value: "question", label: "Questions" },
  { value: "awareness", label: "Awareness" },
] as const;

const TAG_STYLE: Record<CommunityPost["tag"], string> = {
  experience: "bg-ember/10 text-ember-soft ring-ember/25",
  question: "bg-plasma/15 text-plasma-soft ring-plasma/30",
  awareness: "bg-mint/10 text-mint ring-mint/25",
};

type CommunityItem =
  | { kind: "post"; item: CommunityPost }
  | { kind: "report"; item: ScamRecord };

function searchText(item: CommunityItem): string {
  return item.kind === "post"
    ? `${item.item.title} ${item.item.excerpt} ${item.item.author} ${item.item.role}`
    : `${item.item.title} ${item.item.description} ${item.item.organisation ?? ""} ${item.item.domain ?? ""}`;
}

export function CommunityFeed({
  posts,
  reports,
  reportMode,
}: {
  posts: CommunityPost[];
  reports: ScamRecord[];
  reportMode: "live" | "sample";
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]["value"]>("all");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());
  const isSearching = query.trim().toLowerCase() !== deferredQuery;

  const visible = useMemo(() => {
    const items: CommunityItem[] = [
      ...posts.map((item) => ({ kind: "post" as const, item })),
      ...reports.map((item) => ({ kind: "report" as const, item })),
    ];

    return items
      .filter((entry) => {
        const matchesQuery = !deferredQuery || searchText(entry).toLowerCase().includes(deferredQuery);
        if (tab === "reports") return entry.kind === "report" && matchesQuery;
        if (tab !== "all") return entry.kind === "post" && entry.item.tag === tab && matchesQuery;
        return matchesQuery;
      })
      .sort((a, b) => Date.parse(b.item.createdAt) - Date.parse(a.item.createdAt));
  }, [deferredQuery, posts, reports, tab]);

  return (
    <div>
      <label htmlFor="community-search" className="mb-2 block text-sm font-medium text-fg">
        Search posts and reports
      </label>
      <div className="glass-strong flex h-12 items-center gap-3 rounded-xl px-4 focus-within:ring-2 focus-within:ring-mint/70">
        {isSearching ? (
          <LoaderCircle className="size-4 shrink-0 animate-spin text-mint" aria-hidden />
        ) : (
          <Search className="size-4 shrink-0 text-fg-dim" aria-hidden />
        )}
        <input
          id="community-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search a topic, company or domain"
          className="h-full min-w-0 flex-1 bg-transparent text-sm text-fg placeholder:text-fg-dim focus:outline-none"
        />
        <span className="sr-only" aria-live="polite">
          {isSearching ? "Searching community" : `${visible.length} community items`}
        </span>
      </div>

      <div role="group" aria-label="Filter community content" className="my-5 flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={tab === item.value}
            onClick={() => setTab(item.value)}
            className={cn(
              "min-h-11 rounded-full px-4 text-sm transition-[background-color,color,transform] duration-200 hover:-translate-y-0.5",
              tab === item.value
                ? "bg-mint text-ink-950"
                : "bg-white/[0.04] text-fg-muted ring-1 ring-white/10 hover:bg-white/[0.08] hover:text-fg",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <section aria-label="Community posts and reports" aria-busy={isSearching}>
        {isSearching ? <p className="mb-3 text-sm text-fg-muted" aria-hidden="true">Searching posts and reports…</p> : null}
        {reportMode === "sample" && tab !== "experience" && tab !== "question" && tab !== "awareness" ? (
          <p className="mb-4 text-sm text-fg-dim">
            Example reports are sample data, not verified claims about real people or companies.
          </p>
        ) : null}
        <ul className="flex flex-col gap-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map(({ kind, item }) => (
              <motion.li
                layout
                key={`${kind}-${item.id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="community-item"
              >
                {kind === "post" ? (
                  <article>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={cn("rounded-full px-2.5 py-1 font-medium capitalize ring-1", TAG_STYLE[item.tag])}>
                        {item.tag}
                      </span>
                      <time dateTime={item.createdAt} className="text-fg-dim">
                        {relativeTime(item.createdAt)}
                      </time>
                    </div>
                    <h2 className="mt-3 font-display text-lg font-bold leading-snug text-fg">{item.title}</h2>
                    <p className="mt-2 text-[15px] leading-relaxed text-fg-muted">{item.excerpt}</p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                      <span className="text-fg-muted">
                        {item.author}<span className="text-fg-dim">, {item.role}</span>
                      </span>
                      <span className="flex items-center gap-1.5 text-fg-dim" aria-label={`${item.replies} replies`}>
                        <MessageCircle className="size-4" aria-hidden /> {item.replies}
                      </span>
                    </div>
                    <p className="mt-3 text-xs text-fg-dim">Example community post</p>
                  </article>
                ) : (
                  <article>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-risk-high/10 px-2.5 py-1 font-medium text-risk-high ring-1 ring-risk-high/25">
                        {scamTypeLabel(item.scamType)}
                      </span>
                      <span className="text-fg-dim">{reportMode === "live" ? "Moderator approved" : "Example report"}</span>
                      <time dateTime={item.createdAt} className="text-fg-dim">
                        {relativeTime(item.createdAt)}
                      </time>
                    </div>
                    <h2 className="mt-3 font-display text-lg font-bold leading-snug text-fg">{item.title}</h2>
                    <p className="mt-2 text-[15px] leading-relaxed text-fg-muted">{item.description}</p>
                    {item.organisation || item.domain ? (
                      <p className="mt-4 text-sm text-fg-dim">
                        {[item.organisation, item.domain].filter(Boolean).join(" · ")}
                      </p>
                    ) : null}
                    <Link
                      href={reportMode === "live" ? `/community/${item.id}` : `/scams?q=${encodeURIComponent(item.organisation || item.domain || item.title)}`}
                      className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm text-mint transition-colors hover:text-white"
                    >
                      {reportMode === "live" ? "Read report & discuss" : "Open example archive"} <ArrowUpRight className="size-4" aria-hidden />
                    </Link>
                  </article>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        {visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 px-6 py-10 text-center">
            <p className="font-medium text-fg">No matching posts or reports</p>
            <p className="mt-2 text-sm text-fg-muted">Try another search, or clear the search field.</p>
          </div>
        ) : null}
      </section>
    </div>
  );
}
