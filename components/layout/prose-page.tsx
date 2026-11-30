import { PageHeader } from "@/components/layout/page-header";

export function ProsePage({ title, updated, sections }: { title: string; updated: string; sections: { heading: string; body: string[] }[] }) {
  return (
    <>
      <PageHeader title={title} lede={`Last updated ${updated}.`} tone="plasma" />
      <div className="container max-w-3xl">
        {sections.map((s) => (
          <section key={s.heading} className="mt-10 first:mt-0">
            <h2 className="font-display text-2xl font-bold text-fg">{s.heading}</h2>
            {s.body.map((p, i) => (
              <p key={i} className="mt-3 leading-relaxed text-fg-muted">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}
