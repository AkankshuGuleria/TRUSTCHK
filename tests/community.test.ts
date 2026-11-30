import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
const mocks = vi.hoisted(() => ({ session: vi.fn(), exists: vi.fn(), create: vi.fn(), update: vi.fn(), moderate: vi.fn() }));
vi.mock("@/lib/auth/session", () => ({ getSession: mocks.session, isStaff: (r: string) => r === "admin" }));
vi.mock("@/lib/env", () => ({ isDbConfigured: () => true }));
vi.mock("@/lib/db", () => ({ connectDB: vi.fn(), isValidObjectId: (id: string) => /^[a-f0-9]{24}$/.test(id) }));
vi.mock("@/models/ScamReport", () => ({ ScamReport: { exists: mocks.exists } }));
vi.mock("@/models/Community", () => ({ CommunityComment: { create: mocks.create, findOneAndUpdate: mocks.moderate }, CommunityVote: { updateOne: mocks.update } }));
import { POST, PATCH } from "@/app/api/community/[id]/route";
import { resetRateLimits } from "@/lib/rate-limit";
const id = "a".repeat(24);
const context = { params: Promise.resolve({ id }) };
function request(body: unknown, method = "POST", origin = "http://localhost:3000") {
  return new NextRequest(`http://localhost:3000/api/community/${id}`, { method, headers: { host: "localhost:3000", origin, "content-type": "application/json" }, body: JSON.stringify(body) });
}
describe("community mutation permissions", () => {
  beforeEach(() => { vi.clearAllMocks(); resetRateLimits(); mocks.session.mockResolvedValue({ user: { id: "b".repeat(24), role: "user" } }); mocks.exists.mockResolvedValue(true); });
  it("requires sign-in and rejects cross-origin writes", async () => {
    mocks.session.mockResolvedValue(null);
    expect((await POST(request({ action: "vote", value: 1 }), context)).status).toBe(401);
    expect((await POST(request({ action: "vote", value: 1 }, "POST", "https://evil.test"), context)).status).toBe(403);
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it("does not allow comments on unpublished reports", async () => {
    mocks.exists.mockResolvedValue(false);
    expect((await POST(request({ action: "comment", body: "Useful context with evidence." }), context)).status).toBe(404);
    expect(mocks.create).not.toHaveBeenCalled();
  });
  it("stores comments as pending and rejects client-selected approval", async () => {
    expect((await POST(request({ action: "comment", body: "Useful context with evidence." }), context)).status).toBe(201);
    expect(mocks.create).toHaveBeenCalledWith(expect.objectContaining({ status: "pending", report: id }));
    expect((await POST(request({ action: "comment", body: "Useful context with evidence.", status: "approved" }), context)).status).toBe(400);
  });
  it("upserts a vote by report and authenticated user, never by a supplied identity", async () => {
    expect((await POST(request({ action: "vote", value: -1 }), context)).status).toBe(200);
    expect(mocks.update).toHaveBeenCalledWith({ report: id, user: "b".repeat(24) }, { $set: { value: -1 } }, { upsert: true });
  });
  it("restricts comment moderation to staff", async () => {
    expect((await PATCH(request({ status: "approved" }, "PATCH"), context)).status).toBe(403);
    mocks.session.mockResolvedValue({ user: { role: "admin" } }); mocks.moderate.mockResolvedValue({ _id: id });
    expect((await PATCH(request({ status: "approved" }, "PATCH"), context)).status).toBe(200);
  });
});
