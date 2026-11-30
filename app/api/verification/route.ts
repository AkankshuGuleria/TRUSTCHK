import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { isDbConfigured } from "@/lib/env";
import { fieldErrors, getClientIp, guardJson, jsonError } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { getEngineContext } from "@/lib/repo";
import { getSession, isStaff } from "@/lib/auth/session";
import { analyze } from "@/lib/verification/engine";
import { enrichVerification } from "@/lib/verification/research";
import { verificationSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const guard = await guardJson(req, { bucket: "verify", limit: 20, windowMs: 60_000, maxBytes: 24_576 });
  if (!guard.ok) return guard.res;

  const parsed = verificationSchema.safeParse(guard.body);
  if (!parsed.success) return jsonError(400, "Please check your input", { fields: fieldErrors(parsed.error.issues) });

  try {
    const ctx = await getEngineContext();
    const result = await enrichVerification(analyze(parsed.data, ctx), parsed.data);

    let id: string | undefined;
    if (isDbConfigured()) {
      const session = await getSession();
      await connectDB();
      const { Verification } = await import("@/models/Verification");
      // Only the derived result is stored, never the raw pasted text.
      const doc = await Verification.create({
        user: session?.user?.id || undefined,
        category: result.category,
        entity: result.entity,
        riskLevel: result.riskLevel,
        riskScore: result.riskScore,
        confidence: result.confidence,
        summary: result.summary,
        signals: result.signals,
        checks: result.checks,
        sources: result.sources,
        actions: result.actions,
        relatedReports: result.relatedReports,
        research: result.research,
      });
      id = String(doc._id);
    }

    return NextResponse.json({ id, stored: Boolean(id), result }, { status: 201 });
  } catch (err) {
    console.error("[verification] failed:", err instanceof Error ? err.name : "unknown");
    return jsonError(500, "Verification failed. Please try again.");
  }
}

/** Listing verifications is restricted to staff: results can contain personal context. */
export async function GET(req: NextRequest) {
  const rl = rateLimit(`verify-list:${getClientIp(req)}`, 60, 60_000);
  if (!rl.ok) return jsonError(429, "Too many requests");
  const session = await getSession();
  if (!session) return jsonError(401, "Sign in required");
  if (!isStaff(session.user.role)) return jsonError(403, "Forbidden");
  if (!isDbConfigured()) return NextResponse.json({ items: [] });

  await connectDB();
  const { Verification } = await import("@/models/Verification");
  const items = await Verification.find({})
    .select("category entity riskLevel riskScore createdAt")
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  return NextResponse.json({ items });
}
