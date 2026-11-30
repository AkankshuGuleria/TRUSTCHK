import type { Metadata } from "next";
import { IntelligencePage } from "@/components/companies/intelligence-page";

export const metadata: Metadata = {
  title: "Company investigation",
  description:
    "Investigate companies with explainable signals and linked public evidence.",
};

export default function CompanyIntelligenceServerPage() {
  return <IntelligencePage />;
}
