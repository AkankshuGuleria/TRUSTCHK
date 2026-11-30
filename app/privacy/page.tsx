import type { Metadata } from "next";
import { ProsePage } from "@/components/layout/prose-page";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <ProsePage
      title="Privacy policy."
      updated="26 November 2026"
      sections={[
        {
          heading: "What we collect",
          body: [
            "Checks: when you run a check we store the result (risk level, score, signals and a short entity name). We do not store the raw text you paste.",
            "Public research: when configured, company names and website hostnames are sent to Brave Search. Pasted messages, URL query strings and contact fields are not sent. Linked search excerpts and retrieval dates may be stored with the result.",
            "Community: account IDs are stored privately with votes and comments. Approved comments are public; votes do not verify allegations.",
            "Accounts: your name, email and a salted password hash. Passwords are never stored or logged in readable form.",
            "Reports: the details you submit. Anonymous reports omit your email, but a signed-in account may be associated privately with the submission.",
            "Assistant: conversations are processed to answer you and are not stored on our servers.",
          ],
        },
        {
          heading: "What we never do",
          body: ["We do not sell personal data, show advertising, or publish reporter identities. Reports are moderated before publication and may be edited to remove personal information."],
        },
        {
          heading: "Security",
          body: [
            "All traffic is encrypted in transit. Requests are rate limited, inputs are validated, and access to moderation tools is restricted by role.",
            "If an optional AI provider is configured, assistant questions are sent to that provider to generate answers. No account data is included.",
          ],
        },
        {
          heading: "Your choices",
          body: ["You can use checks, reports and the assistant without an account. Account holders can ask for their data to be exported or deleted by contacting the operator of this deployment."],
        },
      ]}
    />
  );
}
