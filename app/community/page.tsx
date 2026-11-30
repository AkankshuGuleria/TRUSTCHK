import type { Metadata } from "next";
import { ArrowUpRight, HeartHandshake, ShieldBan, UserX, Scale } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { CommunityFeed } from "@/components/forms/community-feed";
import { SampleNotice } from "@/components/ui/badges";
import { ButtonLink } from "@/components/ui/button";
import { SAMPLE_POSTS, SAMPLE_SCAMS } from "@/lib/data/sample";
import { listScams } from "@/lib/repo";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Community",
  description: "Experiences, questions and awareness posts from people checking offers before they trust them.",
};

const RULES = [
  { icon: HeartHandshake, text: "Share experiences to protect others, not to shame individuals." },
  { icon: UserX, text: "No personal data: blur names, numbers and ID documents in screenshots." },
  { icon: Scale, text: "Describe what happened. Let moderators judge whether it was fraud." },
  { icon: ShieldBan, text: "No recruiting, selling or links to paid services." },
];

export default async function CommunityPage() {
  const { items: reports, mode } = await listScams({ limit: 30 }).catch((error: unknown) => {
    console.error("Could not load community reports; showing examples instead.", error);
    return { items: SAMPLE_SCAMS.slice(0, 30), mode: "sample" as const };
  });

  return (
    <>
      <PageHeader
        title="Community checks, reports and conversations."
        accent={["Community", "reports"]}
        lede="Read moderated reports, compare notes and find practical safety guidance."
        tone="mint"
        className="pb-8 pt-24 md:pb-10 md:pt-28"
      />
      <div className="container grid items-start gap-8 pb-16 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-label="Community posts and scam reports" className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold text-fg">Latest reports</h2><ButtonLink href="/report" size="sm">Write a report</ButtonLink>
            {mode === "sample" ? <SampleNotice>Demo mode. Reports are not stored until a database is connected.</SampleNotice> : null}
          </div>
          <CommunityFeed posts={mode === "sample" ? SAMPLE_POSTS : []} reports={reports} reportMode={mode} />
        </section>

        <aside className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24">
          <div className="community-panel">
            <h2 className="font-display text-lg font-semibold text-fg">Independent safety sources</h2>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">
              Use official guidance to cross-check advice and report suspected crime.
            </p>
            <ul className="mt-4 flex flex-col gap-3">
              <li>
                <a
                  href="https://www.cisa.gov/secure-our-world/recognize-and-report-phishing"
                  target="_blank"
                  rel="noreferrer"
                  className="community-source"
                >
                  CISA phishing guidance <ArrowUpRight aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href="https://cybercrime.gov.in/" target="_blank" rel="noreferrer" className="community-source">
                  India cybercrime reporting portal <ArrowUpRight aria-hidden="true" />
                </a>
              </li>
            </ul>
            <Link href="/scams" className="community-source mt-3">
              Search the full report archive <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>

          <div className="community-panel">
            <h2 className="font-display text-lg font-semibold text-fg">Independent reviews</h2>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">
              Company checks can search public Reddit, LinkedIn and web results when live research is connected. Read the original sources; social posts are not proof of fraud.
            </p>
          </div>

          <div className="community-panel">
            <h2 className="font-display text-lg font-semibold text-fg">Community guidelines</h2>
            <ul className="mt-5 flex flex-col gap-4">
              {RULES.map((r) => (
                <li key={r.text} className="flex gap-3 text-sm leading-relaxed text-fg-muted">
                  <r.icon className="mt-0.5 size-5 shrink-0 text-mint" aria-hidden /> {r.text}
                </li>
              ))}
            </ul>
          </div>
          <div className="community-panel">
            <p className="font-display text-lg font-semibold text-fg">Have something to report?</p>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">
              Add what happened. Reports stay private until a moderator reviews them.
            </p>
            <ButtonLink href="/report" className="mt-5" size="sm">
              Share a report
            </ButtonLink>
          </div>
        </aside>
      </div>
    </>
  );
}
