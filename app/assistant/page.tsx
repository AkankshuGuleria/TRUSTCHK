import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { AssistantChat } from "@/components/forms/assistant-chat";

export const metadata: Metadata = {
  title: "Assistant",
  description: "Ask about a company, paste a suspicious message, or learn how to verify an offer.",
};

export default function AssistantPage() {
  return (
    <>
      <PageHeader title="Ask before you act." accent={["Ask"]} lede="Paste anything suspicious. Answers are grounded in the verification engine and moderated reports." tone="plasma" className="pb-8 md:pb-10" />
      <div className="container max-w-4xl">
        <AssistantChat />
      </div>
    </>
  );
}
