import { describe, expect, it, vi } from "vitest";
import { authOptions } from "@/lib/auth/options";

const { lean } = vi.hoisted(() => ({ lean: vi.fn() }));
vi.mock("@/lib/db", () => ({ connectDB: vi.fn() }));
vi.mock("@/models/User", () => ({ User: { findOneAndUpdate: () => ({ lean }) } }));

function signIn(verified: boolean, user = { id: "google-sub" }) {
  return authOptions.callbacks!.signIn!({
    account: { provider: "google", type: "oauth", providerAccountId: "google-sub" },
    profile: { sub: "google-sub", email: "member@example.org", ...{ email_verified: verified } },
    user,
  });
}

describe("Google sign-in", () => {
  it("requires a verified Google email", async () => {
    expect(await signIn(false)).toBe(false);
  });
  it("uses the saved account ID and role for the session", async () => {
    lean.mockResolvedValueOnce({ _id: "local-id", role: "moderator", email: "member@example.org" });
    const user = { id: "google-sub" };
    expect(await signIn(true, user)).toBe(true);
    expect(user).toMatchObject({ id: "local-id", role: "moderator" });
  });
  it("denies banned accounts", async () => {
    lean.mockResolvedValueOnce({ isBanned: true });
    expect(await signIn(true)).toBe(false);
  });
  it("preserves existing accounts when the email already belongs to another identity", async () => {
    lean.mockRejectedValueOnce(Object.assign(new Error("duplicate"), { code: 11000 }));
    expect(await signIn(true)).toBe("/login?error=OAuthAccountNotLinked");
  });
});
