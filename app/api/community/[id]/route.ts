import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { connectDB, isValidObjectId } from "@/lib/db";
import { isDbConfigured } from "@/lib/env";
import { getSession, isStaff } from "@/lib/auth/session";
import { guardJson, jsonError, getClientIp } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { ScamReport } from "@/models/ScamReport";
import { CommunityComment, CommunityVote } from "@/models/Community";
const actionSchema = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("vote"), value: z.union([z.literal(-1), z.literal(0), z.literal(1)]) }),
  z.strictObject({ action: z.literal("comment"), body: z.string().trim().min(10).max(2000) }),
]);
type Context = { params: Promise<{ id: string }> };
export async function GET(req: NextRequest, ctx: Context) {
  if (!rateLimit(`discussion:${getClientIp(req)}`, 60, 60_000).ok) return jsonError(429, "Please try again shortly.");
  const { id } = await ctx.params;
  if (!isDbConfigured() || !isValidObjectId(id)) return jsonError(404, "Discussion not found");
  try {
    await connectDB();
    if (!await ScamReport.exists({ _id: id, status: "approved" })) return jsonError(404, "Discussion not found");
    const session = await getSession();
    const [comments, totals, vote] = await Promise.all([
      CommunityComment.find({ report: id, status: "approved" }).select("body createdAt").sort({ createdAt: -1 }).limit(100).lean(),
      CommunityVote.aggregate([{ $match: { report: new mongoose.Types.ObjectId(id) } }, { $group: { _id: null, score: { $sum: "$value" } } }]),
      session ? CommunityVote.findOne({ report: id, user: session.user.id }).select("value").lean() : null,
    ]);
    return NextResponse.json({ comments: comments.map(c => ({ id: String(c._id), body: c.body, createdAt: c.createdAt })), score: totals[0]?.score ?? 0, vote: vote && "value" in vote ? vote.value : 0 });
  } catch { return jsonError(503, "Discussion is temporarily unavailable"); }
}
export async function POST(req: NextRequest, ctx: Context) {
  const guard = await guardJson(req, { bucket: "community", limit: 20, windowMs: 60_000, maxBytes: 8192 });
  if (!guard.ok) return guard.res;
  const session = await getSession();
  if (!session) return jsonError(401, "Sign in to join the discussion");
  if (!isDbConfigured()) return jsonError(503, "Community storage is not connected");
  const { id } = await ctx.params;
  const parsed = actionSchema.safeParse(guard.body);
  if (!isValidObjectId(id) || !parsed.success) return jsonError(400, "Enter a comment of 10–2000 characters or a valid vote");
  try {
    await connectDB();
    if (!await ScamReport.exists({ _id: id, status: "approved" })) return jsonError(404, "Discussion not found");
    if (parsed.data.action === "vote") {
      await CommunityVote.updateOne({ report: id, user: session.user.id }, { $set: { value: parsed.data.value } }, { upsert: true });
      return NextResponse.json({ ok: true });
    }
    if (!rateLimit(`comment-user:${session.user.id}`, 5, 600_000).ok) return jsonError(429, "Please wait before adding another comment");
    await CommunityComment.create({ report: id, user: session.user.id, body: parsed.data.body, status: "pending" });
    return NextResponse.json({ ok: true, status: "pending" }, { status: 201 });
  } catch { return jsonError(503, "Could not save. Please try again."); }
}
export async function PATCH(req: NextRequest, ctx: Context) {
  const guard = await guardJson(req, { bucket: "comment-moderation", limit: 60, windowMs: 60_000, maxBytes: 1024 });
  if (!guard.ok) return guard.res;
  const session = await getSession();
  if (!session || !isStaff(session.user.role)) return jsonError(403, "Staff access required");
  const { id } = await ctx.params;
  const parsed = z.strictObject({ status: z.enum(["approved", "rejected"]) }).safeParse(guard.body);
  if (!parsed.success || !isValidObjectId(id)) return jsonError(400, "Invalid decision");
  try {
    await connectDB();
    const doc = await CommunityComment.findOneAndUpdate({ _id: id, status: "pending" }, { $set: { status: parsed.data.status } });
    if (!doc) return jsonError(404, "Pending comment not found");
    return NextResponse.json({ ok: true });
  } catch { return jsonError(503, "Could not save decision"); }
}
