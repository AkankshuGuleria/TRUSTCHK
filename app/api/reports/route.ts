import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { isDbConfigured } from "@/lib/env";
import { fieldErrors, getClientIp, guardJson, jsonError } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { listScams } from "@/lib/repo";
import { getSession } from "@/lib/auth/session";
import { hostnameOf } from "@/lib/verification/engine";
import { reportSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const guard = await guardJson(req, { bucket: "report", limit: 5, windowMs: 10 * 60_000, maxBytes: 16_384 });
  if (!guard.ok) return guard.res;

  const parsed = reportSchema.safeParse(guard.body);
  if (!parsed.success) return jsonError(400, "Please fix the highlighted fields", { fields: fieldErrors(parsed.error.issues) });
  const d = parsed.data;

  if (!isDbConfigured()) {
    // Sample mode: validated end to end, but nothing is stored.
    return NextResponse.json({ ok: true, stored: false, status: "pending" }, { status: 202 });
  }

  try {
    const session = await getSession();
    await connectDB();
    const { ScamReport } = await import("@/models/ScamReport");
    const doc = await ScamReport.create({
      scamType: d.scamType,
      title: d.title,
      description: d.description,
      organisation: d.organisation || undefined,
      domain: d.domain ? (hostnameOf(d.domain) ?? d.domain.toLowerCase()) : undefined,
      evidenceUrl: d.evidenceUrl || undefined,
      contact: d.contact || undefined,
      paymentDemand: d.paymentDemand || undefined,
      incidentDate: d.incidentDate ? new Date(d.incidentDate) : undefined,
      anonymous: d.anonymous,
      reporterEmail: d.anonymous ? undefined : d.reporterEmail || session?.user?.email || undefined,
      reporterUser: session?.user?.id || undefined,
      status: "pending", // always moderated before publication
    });
    return NextResponse.json({ ok: true, stored: true, id: String(doc._id), status: "pending" }, { status: 201 });
  } catch (err) {
    console.error("[reports] create failed:", err instanceof Error ? err.name : "unknown");
    return jsonError(500, "Could not submit the report. Please try again.");
  }
}

/** Public: approved reports only. The caller cannot choose a status. */
export async function GET(req: NextRequest) {
  const rl = rateLimit(`reports-list:${getClientIp(req)}`, 60, 60_000);
  if (!rl.ok) return jsonError(429, "Too many requests");
  const sp = req.nextUrl.searchParams;
  try {
    const { items, mode } = await listScams({
      q: sp.get("q") ?? "",
      type: sp.get("type") ?? "",
      limit: Number(sp.get("limit") ?? 20) || 20,
    });
    return NextResponse.json({ items, mode });
  } catch (err) {
    console.error("[reports] list failed:", err instanceof Error ? err.name : "unknown");
    return jsonError(500, "Could not load reports");
  }
}
