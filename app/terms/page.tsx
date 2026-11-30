import type { Metadata } from "next";
import { ProsePage } from "@/components/layout/prose-page";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <ProsePage
      title="Terms of use."
      updated="9 November 2026"
      sections={[
        {
          heading: "Guidance, not a verdict",
          body: [
            "TrustCheck results are automated, rule-based guidance. They are not legal findings and do not prove that any organisation is or is not fraudulent. Missing data is shown as missing, never as a clean record.",
          ],
        },
        {
          heading: "Reporting responsibly",
          body: [
            "Only report experiences you believe to be true. Do not include other people's personal data, passwords or identity numbers. Reports are allegations until moderated, and moderators may decline or edit them.",
          ],
        },
        {
          heading: "Acceptable use",
          body: ["Do not attempt to overload, scrape or probe the service, bypass rate limits, or access accounts or tools you are not authorised to use."],
        },
        {
          heading: "Changes",
          body: ["These terms may be updated. Continued use after an update means you accept the revised terms."],
        },
      ]}
    />
  );
}
