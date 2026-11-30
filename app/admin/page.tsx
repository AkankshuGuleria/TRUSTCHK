import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, isStaff } from "@/lib/auth/session";
import { connectDB } from "@/lib/db";
import { isDbConfigured } from "@/lib/env";
import { PageHeader } from "@/components/layout/page-header";
import { ModerationQueue, type PendingReport } from "@/components/forms/moderation-queue";

export const metadata: Metadata = { title: "Moderation", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login?callbackUrl=/admin");
  // Defence in depth: the middleware already blocks non-staff, but never trust a single layer.
  if (!isStaff(session.user.role)) redirect("/dashboard");

  let pending: PendingReport[] = [];
  let comments: PendingReport[] = [];
  let counts = { users: 0, pending: 0, approved: 0, checks: 0 };

  if (isDbConfigured()) {
    await connectDB();
    const [{ ScamReport }, { User }, { Verification }] = await Promise.all([
      import("@/models/ScamReport"),
      import("@/models/User"),
      import("@/models/Verification"),
    ]);
    const [docs, users, pendingCount, approved, checks] = await Promise.all([
      ScamReport.find({ status: "pending" }).select("title description scamType organisation domain evidenceUrl createdAt").sort({ createdAt: 1 }).limit(50).lean(),
      User.estimatedDocumentCount(),
      ScamReport.countDocuments({ status: "pending" }),
      ScamReport.countDocuments({ status: "approved" }),
      Verification.estimatedDocumentCount(),
    ]);
    pending = docs.map((d) => ({
      id: String(d._id),
      title: d.title,
      description: d.description,
      scamType: d.scamType,
      organisation: d.organisation ?? undefined,
      domain: d.domain ?? undefined,
      evidenceUrl: d.evidenceUrl ?? undefined,
      createdAt: new Date((d as { createdAt?: Date }).createdAt ?? 0).toISOString(),
    }));
    const { CommunityComment } = await import("@/models/Community");
    const commentDocs = await CommunityComment.find({ status: "pending" }).select("body createdAt report").sort({ createdAt: 1 }).limit(50).lean();
    comments = commentDocs.map(c => ({ id: String(c._id), title: "Discussion comment", description: String(c.body), scamType: "other", organisation: `Report ${c.report}`, createdAt: new Date(c.createdAt).toISOString() }));
    counts = { users, pending: pendingCount + comments.length, approved, checks };
  }

  return (
    <>
      <PageHeader title="Moderation console." accent={["console."]} lede="Review community reports before they are published. Oldest first." tone="ember" />
      <div className="container">
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Awaiting review", value: counts.pending },
            { label: "Published reports", value: counts.approved },
            { label: "Accounts", value: counts.users },
            { label: "Checks stored", value: counts.checks },
          ].map((s) => (
            <div key={s.label} className="clay rounded-3xl p-6">
              <dt className="text-sm text-fg-muted">{s.label}</dt>
              <dd className="mt-2 font-display text-4xl font-extrabold text-fg">{s.value.toLocaleString("en-IN")}</dd>
            </div>
          ))}
        </dl>
        <section className="mt-8" aria-label="Pending reports">
          <h2 className="mb-4 text-xl font-semibold">Reports</h2><ModerationQueue initial={pending} />
          <h2 className="mb-4 mt-10 text-xl font-semibold">Discussion comments</h2><ModerationQueue initial={comments} endpoint="/api/community" />
        </section>
      </div>
    </>
  );
}
