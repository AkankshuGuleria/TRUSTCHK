import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Providers } from "@/components/layout/providers";
import { InitialLoader } from "@/components/layout/initial-loader";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import "./globals.css";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: { default: "TrustCheck: check before you trust", template: "%s | TrustCheck" },
  description:
    "Verify companies, job offers, internships, certificates and messages before you trust them. Explainable risk scores and moderated scam reports.",
  applicationName: "TrustCheck",
  keywords: ["scam check", "verify company", "fake internship", "job offer scam", "phishing check", "company verification"],
  openGraph: {
    type: "website",
    siteName: "TrustCheck",
    title: "TrustCheck: check before you trust",
    description: "Explainable risk scores for companies, offers and messages. Moderated scam reports.",
  },
  twitter: { card: "summary_large_image", title: "TrustCheck: check before you trust" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0b1530",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <Providers>
          <InitialLoader />
          <SiteHeader />
          <main id="main" className="relative">
            {children}
          </main>
          <SiteFooter />
        </Providers>
        <div className="grain z-grain" aria-hidden />
      </body>
    </html>
  );
}

