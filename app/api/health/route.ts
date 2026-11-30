import { NextResponse } from "next/server";
import { isDbConfigured, isLlmConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({
    ok: true,
    database: isDbConfigured() ? "connected-mode" : "sample-mode",
    assistant: isLlmConfigured() ? "llm" : "built-in",
  });
}
