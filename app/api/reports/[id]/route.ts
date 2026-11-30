import { NextResponse, type NextRequest } from "next/server";
import { connectDB, isValidObjectId } from "@/lib/db";
import { isDbConfigured } from "@/lib/env";
import { fieldErrors, guardJson, jsonError } from "@/lib/http";
import { getSession, isStaff } from "@/lib/auth/session";
import { moderationSchema } from "@/lib/validation";

export const runtime = "nodejs";

/** Moderation: approve or reject a pending report. Staff only. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const guard = await guardJson(req, { bucket: "moderate", limit: 60, windowMs: 60_000, maxBytes: 4096 });
  if (!guard.ok) return guard.res;

  const session = await getSession();
  if (!session) return jsonError(401, "Sign in required");
  if (!isStaff(session.user.role)) return jsonError(403, "Forbidden");

  const { id } = await params;
  if (!isValidObjectId(id)) return jsonError(404, "Report not found");

  const parsed = moderationSchema.safeParse(guard.body);
  if (!parsed.success) return jsonError(400, "Invalid moderation decision", { fields: fieldErrors(parsed.error.issues) });
  if (!isDbConfigured()) return jsonError(503, "Database not configured");

  await connectDB();
  const { ScamReport } = await import("@/models/ScamReport");
  const updated = await ScamReport.findByIdAndUpdate(
    id,
    {
      status: parsed.data.status,
      moderatorNote: parsed.data.note || undefined,
      reviewedBy: session.user.id,
      reviewedAt: new Date(),
    },
    { new: true, runValidators: true },
  )
    .select("status")
    .lean();
  if (!updated) return jsonError(404, "Report not found");
  return NextResponse.json({ ok: true, status: updated.status });
}
