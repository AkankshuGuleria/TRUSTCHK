import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: (destination: string): never => {
    throw new Error(`REDIRECT:${destination}`);
  },
}));

import CheckPage from "@/app/check/page";
import WorkspacePage from "@/app/verify/workspace/page";
import OverviewPage from "@/app/overview/page";

describe("legacy page redirects", () => {
  it.each([CheckPage, WorkspacePage])("preserves a supported category", async (page) => {
    await expect(page({ searchParams: Promise.resolve({ category: "scholarship" }) }))
      .rejects.toThrow("REDIRECT:/verify?category=scholarship");
  });

  it.each([CheckPage, WorkspacePage])("drops unsupported categories", async (page) => {
    await expect(page({ searchParams: Promise.resolve({ category: "untrusted" }) }))
      .rejects.toThrow("REDIRECT:/verify");
  });

  it("takes Overview bookmarks Home", () => {
    expect(() => OverviewPage()).toThrow("REDIRECT:/");
  });
});
