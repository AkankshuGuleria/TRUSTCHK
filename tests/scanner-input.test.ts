import { describe, expect, it } from "vitest";
import { buildScannerRequest } from "@/lib/verification/scanner-input";

describe("homepage scanner input mapping", () => {
  it("normalizes links and rejects values that are not web addresses", () => {
    expect(buildScannerRequest("link", "example.com/login")).toEqual({
      ok: true,
      request: { category: "website", fields: { url: "https://example.com/login" } },
    });
    expect(buildScannerRequest("link", "javascript:alert(1)")).toMatchObject({
      ok: false,
      error: expect.stringMatching(/website URL or domain/i),
    });
    expect(buildScannerRequest("link", "https://user:pass@example.com")).toMatchObject({
      ok: false,
      error: expect.stringMatching(/remove login details/i),
    });
  });

  it("routes an email address and a pasted email with headers to email analysis", () => {
    expect(buildScannerRequest("email-message", "alerts@offers.top")).toEqual({
      ok: true,
      request: { category: "email", fields: { sender: "alerts@offers.top" } },
    });
    expect(buildScannerRequest("email-message", "From: Alex <alerts@offers.top>\nSubject: Act now\n\nPay a fee"))
      .toMatchObject({
        ok: true,
        request: {
          category: "email",
          fields: { sender: "alerts@offers.top", subject: "Act now" },
        },
      });
  });

  it("routes chat text to message analysis and business domains to company analysis", () => {
    expect(buildScannerRequest("email-message", "Pay a fee to claim your job"))
      .toMatchObject({ ok: true, request: { category: "message", fields: { message: "Pay a fee to claim your job" } } });
    expect(buildScannerRequest("business", "https://www.example.com/about"))
      .toMatchObject({
        ok: true,
        request: { category: "company", fields: { company: "example.com", domain: "https://www.example.com" } },
      });
    expect(buildScannerRequest("business", "Kestrel Analytics"))
      .toMatchObject({ ok: true, request: { category: "company", fields: { company: "Kestrel Analytics" } } });
    expect(buildScannerRequest("business", "Acme.com Holdings"))
      .toMatchObject({ ok: true, request: { category: "company", fields: { company: "Acme.com Holdings" } } });
  });

  it("requires non-empty input and enforces the API's input limit", () => {
    expect(buildScannerRequest("business", "  ")).toMatchObject({ ok: false });
    expect(buildScannerRequest("business", "x".repeat(4001))).toMatchObject({ ok: false });
  });
});
