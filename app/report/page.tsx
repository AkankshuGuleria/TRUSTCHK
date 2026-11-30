import type { Metadata } from "next";
import { EyeOff, ScanEye, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ReportWizard } from "@/components/forms/report-wizard";

export const metadata: Metadata = {
  title: "Report a scam",
  description: "Report a fake job, internship, scholarship, certificate or phishing attempt. Reports are moderated before publication.",
};

const PROMISES = [
  { icon: EyeOff, title: "Private by default", body: "Anonymous unless you choose otherwise. Contact details are never public." },
  { icon: ScanEye, title: "Moderated", body: "A moderator reviews every report before anyone else can see it." },
  { icon: Users, title: "Protects others", body: "Approved reports feed the engine, so the next person is warned." },
];

export default function ReportPage() {
  return (
    <>
      <PageHeader title="Report it. Warn the next person." accent={["Warn"]} lede="Three short steps. It takes about two minutes." tone="ember" />
      <div className="container grid gap-10 lg:grid-cols-[1fr_320px]">
        <ReportWizard />
        <aside className="flex flex-col gap-3 lg:pt-14" aria-label="How reports are handled">
          {PROMISES.map((p) => (
            <div key={p.title} className="clay rounded-3xl p-5">
              <p.icon className="size-5 text-ember-soft" aria-hidden />
              <p className="mt-3 font-medium text-fg">{p.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-fg-muted">{p.body}</p>
            </div>
          ))}
        </aside>
      </div>
    </>
  );
}
