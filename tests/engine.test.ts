import { describe, expect, it } from "vitest";
import { analyze, hostnameOf, registrableDomain } from "@/lib/verification/engine";
import { SAMPLE_COMPANIES, SAMPLE_SCAMS } from "@/lib/data/sample";

const ctx = {
  scams: SAMPLE_SCAMS.map(({ id, title, organisation, domain }) => ({ id, title, organisation, domain })),
  companies: SAMPLE_COMPANIES.map(({ slug, name, officialDomain, status }) => ({ slug, name, officialDomain, status })),
  now: new Date("2026-11-09T00:00:00Z"),
};

const ids = (r: ReturnType<typeof analyze>) => r.signals.map((s) => s.id);

describe("verification engine", () => {
  it("flags a classic fee-demand internship scam as critical", () => {
    const r = analyze(
      {
        category: "internship",
        fields: {
          company: "Pixel Careers",
          contact: "hr.pixelcareers@gmail.com",
          details: "Congratulations! You have been selected for our internship. Pay the registration fee of Rs 2500 within 24 hours on WhatsApp to confirm.",
        },
      },
      ctx,
    );
    expect(r.riskLevel).toBe("critical");
    expect(ids(r)).toEqual(expect.arrayContaining(["payment", "free_mail", "urgency", "chat_only", "unsolicited"]));
    expect(r.actions[0]).toMatch(/do not pay/i);
  });

  it("rates a verified company with matching domain as low risk", () => {
    const r = analyze({ category: "company", fields: { company: "Kestrel Analytics", domain: "https://kestrel-analytics.com" } }, ctx);
    expect(r.riskLevel).toBe("low");
    expect(r.matchedCompany?.slug).toBe("kestrel-analytics");
    expect(ids(r)).toContain("verified_profile");
  });

  it("detects a domain that differs from a verified profile", () => {
    const r = analyze({ category: "job", fields: { company: "Kestrel Analytics", contact: "offers@kestrel-careers-hr.xyz" } }, ctx);
    expect(ids(r)).toContain("profile_domain_mismatch");
    expect(ids(r)).toContain("risky_tld");
    expect(["high", "critical"]).toContain(r.riskLevel);
  });

  it("detects brand impersonation and credential requests", () => {
    const r = analyze(
      { category: "email", fields: { sender: "talent@infosys-careers.top", details: "Share your Aadhaar and the OTP you receive to finish onboarding." } },
      ctx,
    );
    expect(ids(r)).toEqual(expect.arrayContaining(["lookalike", "credentials"]));
    expect(r.riskLevel).toBe("critical");
  });

  it("matches community scam reports by domain", () => {
    const r = analyze({ category: "website", fields: { url: "https://quickhire-remote.online/apply" } }, ctx);
    expect(r.relatedReports).toBeGreaterThan(0);
    expect(ids(r)).toContain("reported");
  });

  it("flags raw IP links and shorteners", () => {
    const r = analyze({ category: "message", fields: { message: "Click http://192.168.4.20/claim or bit.ly/abc123 now" } }, ctx);
    expect(ids(r)).toEqual(expect.arrayContaining(["raw_ip", "shortener"]));
  });

  it("returns insufficient for a bare name with no evidence", () => {
    const r = analyze({ category: "company", fields: { company: "Zxqv" } }, ctx);
    expect(r.riskLevel).toBe("insufficient");
    expect(r.confidence).toBeLessThanOrEqual(30);
  });

  it("is deterministic", () => {
    const input = { category: "job", fields: { company: "A Corp", details: "urgent: pay processing fee of $50" } };
    expect(analyze(input, ctx)).toEqual(analyze(input, ctx));
  });

  it("never reports registry or WHOIS as available", () => {
    const r = analyze({ category: "company", fields: { company: "Kestrel Analytics" } }, ctx);
    expect(r.sources.find((s) => s.name.includes("registry"))?.status).toBe("unavailable");
    expect(r.sources.find((s) => s.name.includes("WHOIS"))?.status).toBe("unavailable");
  });

  it("caps score between 0 and 100 and handles huge input", () => {
    const r = analyze({ category: "message", fields: { message: "pay registration fee otp urgent ".repeat(2000) } }, ctx);
    expect(r.riskScore).toBeLessThanOrEqual(100);
    expect(r.riskScore).toBeGreaterThanOrEqual(0);
  });
});

describe("domain helpers", () => {
  it("parses hostnames", () => {
    expect(hostnameOf("https://www.Example.com/path")).toBe("example.com");
    expect(hostnameOf("example.co.in")).toBe("example.co.in");
    expect(hostnameOf("not a url")).toBeNull();
  });
  it("finds registrable domains", () => {
    expect(registrableDomain("careers.example.co.in")).toBe("example.co.in");
    expect(registrableDomain("a.b.example.com")).toBe("example.com");
  });
});
