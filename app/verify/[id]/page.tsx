import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connectDB, isValidObjectId } from "@/lib/db";
import { isDbConfigured } from "@/lib/env";
import { PageHeader } from "@/components/layout/page-header";
import { ReportView, type ReportData } from "@/components/verify/report-view";
import type { RiskLevel } from "@/lib/verification/engine";

export const metadata: Metadata = {
  title: "Verification result",
  robots: { index: false, follow: false },
};

export default async function SavedResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isDbConfigured() || !isValidObjectId(id)) notFound();

  await connectDB();
  const { Verification } = await import("@/models/Verification");
  const doc = await Verification.findById(id).lean();
  if (!doc) notFound();

  const data: ReportData = {
    category: doc.category,
    research: doc.research,
    entity: doc.entity,
    riskLevel: doc.riskLevel as RiskLevel,
    riskScore: doc.riskScore,
    confidence: doc.confidence,
    summary: doc.summary ?? "",
    signals: (doc.signals ?? []).map((s) => ({
      id: String(s.id),
      label: String(s.label),
      detail: String(s.detail),
      weight: Number(s.weight),
      kind: s.kind === "positive" ? "positive" : "negative",
    })),
    checks: (doc.checks ?? []).map((c) => ({ label: String(c.label), status: (c.status ?? "unknown") as "pass", detail: String(c.detail) })),
    sources: (doc.sources ?? []).map((s) => ({ name: String(s.name), status: (s.status ?? "unavailable") as "available", detail: String(s.detail) })),
    actions: (doc.actions ?? []).map(String),
    relatedReports: doc.relatedReports ?? 0,
    checkedAt: new Date((doc as { createdAt?: Date }).createdAt ?? Date.now()).toISOString(),
  };

  return (
    <>
      <PageHeader title="Saved verification result." accent={["result."]} tone="mint" />
      <div className="container">
        <ReportView data={data} id={id} />
      </div>
    </>
  );
}
