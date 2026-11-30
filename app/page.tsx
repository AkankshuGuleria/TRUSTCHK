import type { Metadata } from "next";
import OverviewPage from "@/components/home/overview-page";

export const metadata: Metadata = {
  title: "TrustCheck: check before you trust",
  description:
    "Review warning signs in a message, job offer, scholarship, company or website before you act.",
};

export default function HomePage() {
  return <OverviewPage />;
}
