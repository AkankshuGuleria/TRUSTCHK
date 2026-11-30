/**
 * Data access layer. Reads from MongoDB when configured, otherwise from the
 * curated sample dataset. Every function returns `mode` so the UI can label
 * sample data honestly.
 */
import { connectDB } from "@/lib/db";
import { isDbConfigured } from "@/lib/env";
import { escapeRegex } from "@/lib/utils";
import {
  SAMPLE_COMPANIES,
  SAMPLE_GUIDES,
  SAMPLE_SCAMS,
  type CompanyRecord,
  type GuideRecord,
  type ScamRecord,
} from "@/lib/data/sample";
import type { KnownCompany, KnownScam } from "@/lib/verification/engine";

export type DataMode = "live" | "sample";
export type Listing<T> = { items: T[]; mode: DataMode };

const str = (v: unknown, max = 120) => (typeof v === "string" ? v.slice(0, max) : "");
const iso = (d: unknown) => (d instanceof Date ? d.toISOString() : typeof d === "string" ? d : new Date(0).toISOString());

function matches(hay: (string | undefined)[], q: string) {
  const needle = q.toLowerCase();
  return hay.some((h) => h?.toLowerCase().includes(needle));
}

/* ------------------------------------------------------------------ Companies */

type CompanyFilter = { q?: string; industry?: string; status?: string };

function toCompany(doc: Record<string, unknown>): CompanyRecord {
  return {
    slug: str(doc.slug),
    name: str(doc.name, 160),
    description: str(doc.description, 2000),
    industry: str(doc.industry, 80) || "Other",
    officialDomain: str(doc.officialDomain, 200) || undefined,
    foundingYear: typeof doc.foundingYear === "number" ? doc.foundingYear : undefined,
    headquarters: str(doc.headquarters, 160) || undefined,
    locations: Array.isArray(doc.locations) ? doc.locations.map((l) => str(l)) : [],
    productsServices: Array.isArray(doc.productsServices) ? doc.productsServices.map((l) => str(l)) : [],
    registrationNumber: str(doc.registrationNumber, 60) || undefined,
    registrationCountry: str(doc.registrationCountry, 60) || undefined,
    status: (["verified", "unverified", "disputed", "flagged"].includes(str(doc.status)) ? doc.status : "unverified") as CompanyRecord["status"],
    employeeRating: typeof doc.employeeRating === "number" ? doc.employeeRating : undefined,
    employeeReviewCount: Number(doc.employeeReviewCount ?? 0),
    customerRating: typeof doc.customerRating === "number" ? doc.customerRating : undefined,
    customerReviewCount: Number(doc.customerReviewCount ?? 0),
    sources: Array.isArray(doc.sources)
      ? (doc.sources as Record<string, unknown>[]).map((s) => ({ name: str(s.name), retrievedAt: iso(s.retrievedAt) }))
      : [],
    updatedAt: iso(doc.updatedAt),
  };
}

export async function listCompanies(filter: CompanyFilter = {}): Promise<Listing<CompanyRecord>> {
  const q = str(filter.q, 80).trim();
  const industry = str(filter.industry, 80);
  const status = str(filter.status, 20);

  if (!isDbConfigured()) {
    const items = SAMPLE_COMPANIES.filter(
      (c) =>
        (!q || matches([c.name, c.description, c.industry, c.officialDomain], q)) &&
        (!industry || c.industry === industry) &&
        (!status || c.status === status),
    );
    return { items, mode: "sample" };
  }

  await connectDB();
  const { Company } = await import("@/models/Company");
  const query: Record<string, unknown> = {};
  if (q) query.name = { $regex: escapeRegex(q), $options: "i" };
  if (industry) query.industry = industry;
  if (status) query.status = status;
  const docs = await Company.find(query).sort({ updatedAt: -1 }).limit(60).lean();
  return { items: docs.map((d) => toCompany(d as unknown as Record<string, unknown>)), mode: "live" };
}

export async function getCompany(slug: string): Promise<{ item: CompanyRecord | null; mode: DataMode }> {
  const safe = str(slug, 90).toLowerCase();
  if (!/^[a-z0-9-]+$/.test(safe)) return { item: null, mode: isDbConfigured() ? "live" : "sample" };
  if (!isDbConfigured()) return { item: SAMPLE_COMPANIES.find((c) => c.slug === safe) ?? null, mode: "sample" };
  await connectDB();
  const { Company } = await import("@/models/Company");
  const doc = await Company.findOne({ slug: safe }).lean();
  return { item: doc ? toCompany(doc as unknown as Record<string, unknown>) : null, mode: "live" };
}

/* ---------------------------------------------------------------- Scam reports */

type ScamFilter = { q?: string; type?: string; limit?: number };

function toScam(doc: Record<string, unknown>): ScamRecord {
  return {
    id: String(doc._id ?? doc.id),
    title: str(doc.title, 160),
    description: str(doc.description, 5000),
    scamType: str(doc.scamType, 40),
    organisation: str(doc.organisation, 160) || undefined,
    domain: str(doc.domain, 200) || undefined,
    paymentDemand: str(doc.paymentDemand, 200) || undefined,
    createdAt: iso(doc.createdAt),
  };
}

/** Public listing: only moderator-approved reports, never reporter identity. */
export async function listScams(filter: ScamFilter = {}): Promise<Listing<ScamRecord>> {
  const q = str(filter.q, 80).trim();
  const type = str(filter.type, 40);
  const limit = Math.min(100, Math.max(1, filter.limit ?? 50));

  if (!isDbConfigured()) {
    const items = SAMPLE_SCAMS.filter(
      (s) => (!q || matches([s.title, s.description, s.organisation, s.domain], q)) && (!type || s.scamType === type),
    ).slice(0, limit);
    return { items, mode: "sample" };
  }

  await connectDB();
  const { ScamReport } = await import("@/models/ScamReport");
  const query: Record<string, unknown> = { status: "approved" };
  if (type) query.scamType = type;
  if (q) {
    const rx = { $regex: escapeRegex(q), $options: "i" };
    query.$or = [{ title: rx }, { organisation: rx }, { domain: rx }];
  }
  const docs = await ScamReport.find(query)
    .select("title description scamType organisation domain paymentDemand createdAt")
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
  return { items: docs.map((d) => toScam(d as unknown as Record<string, unknown>)), mode: "live" };
}

/* ---------------------------------------------------------------------- Guides */

function toGuide(doc: Record<string, unknown>): GuideRecord {
  // DB content is plain text: blank-line separated paragraphs, "## " headings.
  const raw = str(doc.content, 20000);
  const sections: GuideRecord["sections"] = [];
  let current: GuideRecord["sections"][number] = { heading: "Overview", body: [] };
  for (const block of raw.split(/\n{2,}/)) {
    const t = block.trim();
    if (!t) continue;
    if (t.startsWith("## ")) {
      if (current.body.length) sections.push(current);
      current = { heading: t.slice(3).trim(), body: [] };
    } else current.body.push(t);
  }
  if (current.body.length) sections.push(current);
  return {
    slug: str(doc.slug, 90),
    title: str(doc.title, 160),
    summary: str(doc.summary, 400),
    category: str(doc.category, 60),
    readTimeMinutes: Number(doc.readTimeMinutes ?? 5),
    sections,
    updatedAt: iso(doc.updatedAt),
  };
}

export async function listGuides(category?: string): Promise<Listing<GuideRecord>> {
  const cat = str(category, 60);
  if (!isDbConfigured()) return { items: SAMPLE_GUIDES.filter((g) => !cat || g.category === cat), mode: "sample" };
  await connectDB();
  const { Guide } = await import("@/models/Guide");
  const query: Record<string, unknown> = { status: "published" };
  if (cat) query.category = cat;
  const docs = await Guide.find(query).sort({ updatedAt: -1 }).limit(100).lean();
  return { items: docs.map((d) => toGuide(d as unknown as Record<string, unknown>)), mode: "live" };
}

export async function getGuide(slug: string): Promise<GuideRecord | null> {
  const safe = str(slug, 90).toLowerCase();
  if (!/^[a-z0-9-]+$/.test(safe)) return null;
  if (!isDbConfigured()) return SAMPLE_GUIDES.find((g) => g.slug === safe) ?? null;
  await connectDB();
  const { Guide } = await import("@/models/Guide");
  const doc = await Guide.findOne({ slug: safe, status: "published" }).lean();
  return doc ? toGuide(doc as unknown as Record<string, unknown>) : null;
}

/* ------------------------------------------------------------ Engine context */

export async function getEngineContext(): Promise<{ scams: KnownScam[]; companies: KnownCompany[] }> {
  if (!isDbConfigured()) {
    return {
      scams: [],
      companies: [],
    };
  }
  await connectDB();
  const [{ ScamReport }, { Company }] = await Promise.all([import("@/models/ScamReport"), import("@/models/Company")]);
  const [scams, companies] = await Promise.all([
    ScamReport.find({ status: "approved" }).select("title organisation domain").sort({ createdAt: -1 }).limit(1000).lean(),
    Company.find({}).select("slug name officialDomain status").limit(2000).lean(),
  ]);
  return {
    scams: scams.map((s) => ({ id: String(s._id), title: s.title, organisation: s.organisation ?? undefined, domain: s.domain ?? undefined })),
    companies: companies.map((c) => ({ slug: c.slug, name: c.name, officialDomain: c.officialDomain ?? undefined, status: c.status })),
  };
}
