import { describe, expect, it, vi } from "vitest";
import { researchCompany, researchSubject, safeEvidenceUrl } from "@/lib/verification/research";
import { analyze } from "@/lib/verification/engine";

describe("public evidence research", () => {
  it("never sends private messages, email addresses or URL paths as search terms", () => {
    expect(researchSubject({ category: "job", fields: { company: "Acme", url: "https://acme.test/private?token=secret", details: "my secret", contact: "private@example.com" } })).toEqual({ name: "Acme", host: "acme.test" });
  });
  it("reports missing credentials without pretending to have searched", async () => {
    const fetcher = vi.fn();
    const result = await researchCompany({ category: "company", fields: { company: "Acme" } }, { apiKey: "", fetcher });
    expect(result.status).toBe("unavailable");
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("deduplicates results and discards unrelated names and unsafe URLs", async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({ web: { results: [
      { title: "Acme company", url: "https://acme.test/?utm_source=search", description: "<b>Acme</b> builds tools" },
      { title: "Acme company", url: "https://acme.test/", description: "duplicate" },
      { title: "Other business", url: "https://other.test/", description: "unrelated" },
      { title: "Acme", url: "javascript:alert(1)" },
    ] } }))) as unknown as typeof fetch;
    const r = await researchCompany({ category: "company", fields: { company: "Acme", domain: "acme.test" } }, { apiKey: "test", fetcher });
    expect(r.status).toBe("complete");
    expect(r.evidence).toHaveLength(1);
    expect(r.evidence[0].excerpt).toBe("Acme builds tools");
    expect(r.coverage.find(c => c.name === "Reddit")?.count).toBe(0);
    expect(r.conclusion).toContain("not a verified verdict");
  });
  it("survives provider failures without converting them to a clean record", async () => {
    const fetcher = vi.fn().mockRejectedValueOnce(new Error("timeout")).mockResolvedValue(new Response(JSON.stringify({ web: { results: [] } }))) as typeof fetch;
    const result = await researchCompany({ category: "company", fields: { company: "Acme" } }, { apiKey: "test", fetcher });
    expect(result.coverage[0].status).toBe("failed");
    expect(result.conclusion).toContain("does not prove");
  });
  it("rejects dangerous evidence links", () => {
    for (const url of ["file:///etc/passwd", "http://127.0.0.1/", "http://a:b@example.com", "http://foo.internal", "javascript:alert(1)"]) expect(safeEvidenceUrl(url)).toBeNull();
  });
});
describe("evidence limits and false positives", () => {
  it("does not label an unknown company's HTTPS website safe", () => {
    expect(analyze({ category: "company", fields: { company: "Unknown Corporation", domain: "https://unknown-corp.com" } }).riskLevel).toBe("insufficient");
  });
  it("does not turn explicit safety advice into fee or credential demands", () => {
    const result = analyze({ category: "job", fields: { details: "No registration fee is required. Never share your password or OTP. Interviews take place next week." } });
    expect(result.signals.map(s => s.id)).not.toContain("payment");
    expect(result.signals.map(s => s.id)).not.toContain("credentials");
  });
});
