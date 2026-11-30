import { safeEvidenceUrl } from "@/lib/verification/research";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connectDB, isValidObjectId } from "@/lib/db";
import { isDbConfigured } from "@/lib/env";
import { ScamReport } from "@/models/ScamReport";
import { PageHeader } from "@/components/layout/page-header";
import { ReportDiscussion } from "@/components/forms/report-discussion";
export const dynamic = "force-dynamic";
export const metadata = { title: "Community report" };
export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isDbConfigured() || !isValidObjectId(id)) notFound();
  await connectDB();
  const report = await ScamReport.findOne({ _id: id, status: "approved" }).select("title description organisation domain evidenceUrl createdAt").lean();
  if (!report) notFound();
  return <><PageHeader title={report.title} lede="Community report. Reviewed for publication; allegations are not independently proven." /><div className="container pb-20"><article className="max-w-3xl"><Link href="/community" className="text-mint underline">All community reports</Link><p className="my-5 text-fg-muted">{report.organisation} {report.domain}</p><p className="whitespace-pre-wrap break-words text-lg leading-relaxed">{report.description}</p>{report.evidenceUrl && safeEvidenceUrl(report.evidenceUrl) ? <p className="mt-6"><a className="text-mint underline" href={safeEvidenceUrl(report.evidenceUrl)!} rel="noopener noreferrer" target="_blank">Open evidence supplied by the reporter</a><span className="mt-2 block text-sm text-fg-muted">External source. Publication does not verify its claims.</span></p> : null}<ReportDiscussion id={id} /></article></div></>;
}
