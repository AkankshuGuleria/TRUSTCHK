import { hostnameOf, normalise, type VerificationInput, type VerificationResult } from "./engine";
export type Evidence = { title: string; url: string; excerpt: string; kind: "website" | "reddit" | "linkedin" | "web"; retrievedAt: string; relevance: "domain" | "name" };
export type Research = { status: "complete" | "partial" | "unavailable" | "not_provided"; evidence: Evidence[]; coverage: { name: string; status: "searched" | "failed" | "unavailable"; count: number }[]; conclusion: string };
type SearchItem = { title?: string; url?: string; description?: string };
const plain = (value: string) => value.replace(/<[^>]*>/g, "").replace(/&(?:amp|quot|lt|gt);/g, " ").trim();

// Only explicit company names and hostnames are searched, never private pasted messages.
export function researchSubject(input: VerificationInput) {
  const name = (input.fields.company || input.fields.provider || input.fields.issuer || "").replace(/[^\p{L}\p{N} &.-]/gu, " ").trim().slice(0, 120);
  return { name, host: hostnameOf(input.fields.domain || input.fields.url || "") };
}
export function safeEvidenceUrl(raw: string): string | null {
  try {
    const url = new URL(raw);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || !url.hostname.includes('.') || /^[\d.]+$/.test(url.hostname) || url.hostname.includes(':') || /\.(local|internal|localhost)$/.test(url.hostname)) return null;
    url.hash = "";
    for (const key of [...url.searchParams.keys()]) if (/^(utm_|fbclid|gclid)/.test(key)) url.searchParams.delete(key);
    return url.toString();
  } catch { return null; }
}
export async function researchCompany(input: VerificationInput, options: { apiKey?: string; fetcher?: typeof fetch } = {}): Promise<Research> {
  const { name, host } = researchSubject(input);
  const evidence: Evidence[] = [];
  const subject = name || host;
  if (!subject) return { status: "not_provided", evidence, coverage: [], conclusion: "Add a company name or website to search public sources. Message text is not sent to search providers." };
  const query = `"${subject}"`;
  const searches = [
    { name: "Company website", q: host ? `site:${host} about contact` : `"${subject}" official company website` },
    { name: "Independent web", q: `${query} reviews complaints company` },
    { name: "Reddit", q: `${query} site:reddit.com` },
    { name: "LinkedIn", q: `${query} site:linkedin.com` },
  ];
  const key = options.apiKey ?? process.env.BRAVE_SEARCH_API_KEY;
  if (!key?.trim()) return { status: "unavailable", evidence, coverage: searches.map(s => ({ name: s.name, status: "unavailable", count: 0 })), conclusion: "Live research is unavailable. Pattern checks cannot establish whether this company is genuine." };
  const fetcher = options.fetcher ?? fetch;
  const seen = new Set<string>();
  const coverage: Research["coverage"] = [];
  for (const search of searches) {
    try {
      // Fixed provider host; user-supplied websites are never fetched by the server.
      const url = new URL("https://api.search.brave.com/res/v1/web/search");
      url.searchParams.set("q", search.q); url.searchParams.set("count", "6");
      const response = await fetcher(url, { headers: { Accept: "application/json", "X-Subscription-Token": key }, signal: AbortSignal.timeout(5000), cache: "no-store", redirect: "error" });
      if (!response.ok) throw new Error("Search unavailable");
      const data = await response.json() as { web?: { results?: SearchItem[] } };
      let count = 0;
      for (const item of (data.web?.results ?? []).slice(0, 6)) {
        if (typeof item.url !== "string" || typeof item.title !== "string") continue;
        const link = safeEvidenceUrl(item.url);
        if (!link) continue;
        const resultHost = new URL(link).hostname.replace(/^www\./, "");
        if (search.name === "Reddit" && !/(^|\.)reddit\.com$/.test(resultHost)) continue;
        if (search.name === "LinkedIn" && !/(^|\.)linkedin\.com$/.test(resultHost)) continue;
        const text = plain(`${item.title} ${typeof item.description === "string" ? item.description : ""}`);
        const domainMatch = !!host && (resultHost === host || resultHost.endsWith(`.${host}`) || text.toLowerCase().includes(host));
        const nameMatch = !!name && normalise(text).includes(normalise(name));
        if (!domainMatch && !nameMatch) continue;
        count++;
        if (seen.has(link)) continue;
        seen.add(link);
        evidence.push({ title: plain(item.title).slice(0, 200), url: link, excerpt: plain(typeof item.description === "string" ? item.description : "").slice(0, 600), kind: /(^|\.)reddit\.com$/.test(resultHost) ? "reddit" : /(^|\.)linkedin\.com$/.test(resultHost) ? "linkedin" : host && (resultHost === host || resultHost.endsWith(`.${host}`)) ? "website" : "web", retrievedAt: new Date().toISOString(), relevance: domainMatch ? "domain" : "name" });
      }
      coverage.push({ name: search.name, status: "searched", count });
    } catch { coverage.push({ name: search.name, status: "failed", count: 0 }); }
  }
  const failures = coverage.filter(c => c.status === "failed").length;
  return { status: failures === searches.length ? "unavailable" : failures ? "partial" : "complete", evidence, coverage,
    conclusion: evidence.length ? `Found ${evidence.length} relevant public search results. These are leads, not a verified verdict. Website claims are self-published; social posts are allegations or experiences. Check the originals and confirm the exact legal entity and domain.` : "No relevant public evidence was retrieved. This does not prove that the company is genuine or fraudulent." };
}
export async function enrichVerification(result: VerificationResult, input: VerificationInput): Promise<VerificationResult> {
  const research = await researchCompany(input);
  return { ...result, research, sources: [...result.sources, ...research.coverage.map(c => ({ name: c.name, status: c.status === "searched" ? "available" as const : "unavailable" as const, detail: c.status === "searched" ? `${c.count} relevant indexed results. Full pages not independently verified.` : "Public search unavailable; no conclusion drawn." }))] };
}
