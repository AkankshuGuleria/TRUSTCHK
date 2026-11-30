import { NextResponse, type NextRequest } from "next/server";
import { hash } from "bcryptjs";
import { connectDB } from "@/lib/db";
import { isDbConfigured } from "@/lib/env";
import { fieldErrors, guardJson, jsonError } from "@/lib/http";
import { registerSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const guard = await guardJson(req, { bucket: "register", limit: 5, windowMs: 60 * 60_000, maxBytes: 4096 });
  if (!guard.ok) return guard.res;

  const parsed = registerSchema.safeParse(guard.body);
  if (!parsed.success) return jsonError(400, "Please fix the highlighted fields", { fields: fieldErrors(parsed.error.issues) });

  if (!isDbConfigured()) {
    return jsonError(503, "Accounts are unavailable until a database is connected (set MONGODB_URI).");
  }

  try {
    await connectDB();
    const { User } = await import("@/models/User");
    const { name, email, password } = parsed.data;
    const exists = await User.exists({ email });
    if (exists) {
      // Generic message avoids confirming which emails are registered.
      return jsonError(409, "We could not create an account with these details. Try signing in instead.");
    }
    const passwordHash = await hash(password, 12);
    // Role is always "user". Elevated roles can only be granted directly in the database.
    await User.create({ name, email, passwordHash, role: "user" });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("[register] failed:", err instanceof Error ? err.name : "unknown");
    return jsonError(500, "Something went wrong. Please try again.");
  }
}
