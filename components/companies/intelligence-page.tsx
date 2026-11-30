import { PageHeader } from "@/components/layout/page-header";
import { VerifyClient } from "@/components/verify/verify-client";
export function IntelligencePage() {
  return <><PageHeader title="Investigate a company." lede="Start with its name and website. Trace public sources and review the evidence before making a decision." /><VerifyClient initialCategory="company" /></>;
}
