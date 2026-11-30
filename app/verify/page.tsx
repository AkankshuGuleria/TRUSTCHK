import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { VerifyClient } from "@/components/verify/verify-client";

export const metadata: Metadata = {
  title: "Run a check",
  description: "Check a company, job offer, internship, certificate, email, website or message for scam signals.",
};

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ category?: string | string[] }> }) {
  const sp = await searchParams;
  const category = typeof sp.category === "string" ? sp.category : undefined;
  return (
    <>
      <PageHeader
        title="Run a check before you commit."
        accent={["check"]}
        lede="Pick what you received, add what you know, and review risk signals alongside public evidence. Live research may take up to 20 seconds."
        tone="plasma"
      />
      <VerifyClient initialCategory={category} />
    </>
  );
}
