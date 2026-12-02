"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { ArrowDown, ArrowUp } from "lucide-react";
import { TextAreaField } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
type Discussion = { score: number; vote: number; comments: { id: string; body: string; createdAt: string }[] };
export function ReportDiscussion({ id }: { id: string }) {
  const { status } = useSession();
  const [data, setData] = useState<Discussion | null>(null);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    const response = await fetch(`/api/community/${id}`);
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not load discussion");
    setData(result);
  }, [id]);
  useEffect(() => { refresh().catch(e => setError(e.message)); }, [refresh, status]);
  async function send(action: { action: "vote"; value: number } | { action: "comment"; body: string }) {
    setBusy(true); setNotice(""); setError("");
    try {
      const res = await fetch(`/api/community/${id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(action) });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Could not save");
      if (action.action === "comment") { setBody(""); setNotice("Comment submitted. It will appear after moderator review."); }
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Please try again"); }
    finally { setBusy(false); }
  }
  function submit(e: FormEvent) { e.preventDefault(); void send({ action: "comment", body }); }
  return <section className="mt-8 border-t border-white/15 pt-6" aria-labelledby="discussion-heading">
    <div className="flex flex-wrap items-center justify-between gap-4"><h2 id="discussion-heading" className="text-2xl font-semibold">Discussion</h2>
      <div className="flex items-center gap-3" aria-label="Report usefulness votes">
        <button className="tc-action tc-filter grid size-11 place-items-center" aria-label="Upvote useful report" aria-pressed={data?.vote === 1} disabled={busy || status !== "authenticated" || !data} onClick={() => send({ action: "vote", value: data?.vote === 1 ? 0 : 1 })}><ArrowUp size={18} /></button>
        <span aria-live="polite">{data?.score ?? "—"}</span>
        <button className="tc-action tc-filter grid size-11 place-items-center" aria-label="Downvote report" aria-pressed={data?.vote === -1} disabled={busy || status !== "authenticated" || !data} onClick={() => send({ action: "vote", value: data?.vote === -1 ? 0 : -1 })}><ArrowDown size={18} /></button>
      </div></div>
    <p className="mt-2 text-sm text-fg-muted">Votes reflect usefulness, not whether an allegation is true. Comments are reviewed before publication.</p>
    {error && <p role="alert" className="mt-4 text-risk-high">{error} <button className="underline" onClick={() => { setError(""); refresh().catch(e => setError(e.message)); }}>Retry</button></p>}
    {notice && <p role="status" className="mt-4 text-mint">{notice}</p>}
    {status === "authenticated" ? <form className="terminal-form mt-6 space-y-4" onSubmit={submit}><TextAreaField id="comment" label="Add context or a first-hand experience" help="Include public evidence links. Do not share personal information." required minLength={10} maxLength={2000} value={body} onChange={e => setBody(e.target.value)} /><Button disabled={busy} type="submit">{busy ? "Saving…" : "Submit comment"}</Button></form> : <p className="mt-5"><Link className="text-mint underline" href={`/login?callbackUrl=${encodeURIComponent(`/community/${id}`)}`}>Sign in to vote or comment</Link></p>}
    <ul className="mt-6 divide-y divide-white/10">{data?.comments.map(c => <li key={c.id} className="py-5"><p className="mb-2 text-sm text-fg-dim">Community member · {new Date(c.createdAt).toLocaleDateString("en-GB")}</p><p className="whitespace-pre-wrap break-words leading-relaxed">{c.body}</p></li>)}</ul>
    {data && !data.comments.length && <p className="py-6 text-fg-muted">No published comments yet. Add useful context to start the discussion.</p>}
    {!data && !error && <p role="status" className="py-6 text-fg-muted">Loading discussion…</p>}
  </section>;
}
