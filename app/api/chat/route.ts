import { NextResponse, type NextRequest } from "next/server";
import { fieldErrors, guardJson, jsonError } from "@/lib/http";
import { isLlmConfigured } from "@/lib/env";
import { getEngineContext } from "@/lib/repo";
import { builtInReply, groundingFor, llmReply } from "@/lib/assistant";
import { chatSchema } from "@/lib/validation";

export const runtime = "nodejs";

/**
 * Stateless chat: the client sends a short history; nothing is persisted.
 * This keeps pasted messages (which may contain personal data) off the server.
 */
export async function POST(req: NextRequest) {
  const guard = await guardJson(req, { bucket: "chat", limit: 12, windowMs: 60_000, maxBytes: 64_000 });
  if (!guard.ok) return guard.res;

  const parsed = chatSchema.safeParse(guard.body);
  if (!parsed.success) return jsonError(400, "Invalid message", { fields: fieldErrors(parsed.error.issues) });
  const { message, history } = parsed.data;

  try {
    const ctx = await getEngineContext();
    const fallback = builtInReply(message, ctx);

    if (!isLlmConfigured()) return NextResponse.json({ ...fallback, mode: "built-in" });

    const { company, engine } = groundingFor(message, ctx);
    const context = JSON.stringify({
      company: company ?? null,
      engine: engine
        ? {
            riskLevel: engine.riskLevel,
            riskScore: engine.riskScore,
            signals: engine.signals.map((s) => ({ label: s.label, detail: s.detail })),
            matchedReports: engine.matchedReports,
          }
        : null,
      unavailableSources: ["official company registry", "WHOIS domain age", "review platforms"],
    });

    try {
      const reply = await llmReply(message, history, context);
      return NextResponse.json({ reply, sources: fallback.sources, engine: fallback.engine, mode: "llm" });
    } catch (err) {
      console.error("[chat] LLM failed, using built-in:", err instanceof Error ? err.message.slice(0, 80) : "unknown");
      return NextResponse.json({ ...fallback, mode: "built-in" });
    }
  } catch (err) {
    console.error("[chat] failed:", err instanceof Error ? err.name : "unknown");
    return jsonError(500, "The assistant is unavailable right now.");
  }
}
