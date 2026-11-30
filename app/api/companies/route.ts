import { NextResponse, type NextRequest } from "next/server";
import { getClientIp, jsonError } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { listCompanies } from "@/lib/repo";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const rl = rateLimit(`companies:${getClientIp(req)}`, 60, 60_000);
  if (!rl.ok) return jsonError(429, "Too many requests");
  const sp = req.nextUrl.searchParams;
  try {
    const data = await listCompanies({
      q: sp.get("q") ?? "",
      industry: sp.get("industry") ?? "",
      status: sp.get("status") ?? "",
    });
    return NextResponse.json(data);
  } catch (err) {
    console.error("[companies] failed:", err instanceof Error ? err.name : "unknown");
    return jsonError(500, "Could not load companies");
  }
}
