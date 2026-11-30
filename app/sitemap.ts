import type { MetadataRoute } from "next";
import { listCompanies, listGuides } from "@/lib/repo";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const statics = ["", "/verify", "/companies", "/scams", "/report", "/guides", "/community", "/assistant", "/privacy", "/terms"].map((p) => ({
    url: `${base}${p}`,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.7,
  }));
  const [companies, guides] = await Promise.all([
    listCompanies().catch(() => ({ items: [] })),
    listGuides().catch(() => ({ items: [] })),
  ]);
  return [
    ...statics,
    ...companies.items.map((c) => ({ url: `${base}/companies/${c.slug}`, lastModified: c.updatedAt, priority: 0.5 })),
    ...guides.items.map((g) => ({ url: `${base}/guides/${g.slug}`, lastModified: g.updatedAt, priority: 0.6 })),
  ];
}
