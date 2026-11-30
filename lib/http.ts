import { NextResponse, type NextRequest } from "next/server";
import { rateLimit } from "@/lib/rate-limit";

export function jsonError(status: number, error: string, extra: Record<string, unknown> = {}, headers?: HeadersInit) {
  return NextResponse.json({ error, ...extra }, { status, headers });
}

export function getClientIp(req: NextRequest | Request): string {
  const h = req.headers;
  const fwd = h.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim().slice(0, 64);
  return (h.get("x-real-ip") ?? "unknown").slice(0, 64);
}

/**
 * CSRF defence for JSON APIs: browsers always send Origin on cross-origin
 * POST/PATCH/DELETE. Reject when it does not match the host serving the API.
 */
export function isSameOrigin(req: NextRequest | Request): boolean {
  const origin = req.headers.get("origin");
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;
  if (!origin) return true; // non-browser client (curl, server-to-server)
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

type GuardOptions = { bucket: string; limit: number; windowMs: number; maxBytes?: number };

/**
 * Shared pre-flight for mutating endpoints: same-origin, content type,
 * body size and rate limit. Returns either an error response or the parsed body.
 */
export async function guardJson(
  req: NextRequest,
  { bucket, limit, windowMs, maxBytes = 16_384 }: GuardOptions,
): Promise<{ ok: true; body: unknown } | { ok: false; res: NextResponse }> {
  if (!isSameOrigin(req)) return { ok: false, res: jsonError(403, "Cross-origin request blocked") };

  const rl = rateLimit(`${bucket}:${getClientIp(req)}`, limit, windowMs);
  if (!rl.ok) {
    return {
      ok: false,
      res: jsonError(429, "Too many requests. Please slow down.", { retryAfter: rl.retryAfter }, {
        "Retry-After": String(rl.retryAfter),
      }),
    };
  }

  const type = req.headers.get("content-type") ?? "";
  if (!type.toLowerCase().startsWith("application/json")) {
    return { ok: false, res: jsonError(415, "Content-Type must be application/json") };
  }

  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > maxBytes) return { ok: false, res: jsonError(413, "Request body too large") };

  const text = await req.text();
  if (new TextEncoder().encode(text).length > maxBytes) {
    return { ok: false, res: jsonError(413, "Request body too large") };
  }
  try {
    return { ok: true, body: JSON.parse(text) as unknown };
  } catch {
    return { ok: false, res: jsonError(400, "Malformed JSON") };
  }
}

/** Flatten zod issues into a field -> message map without leaking internals. */
export function fieldErrors(issues: { path: PropertyKey[]; message: string }[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path.map(String).join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
