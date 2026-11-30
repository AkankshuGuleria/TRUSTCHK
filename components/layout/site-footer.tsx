import Link from "next/link";
import { Logo } from "@/components/layout/logo";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { href: "/verify", label: "Run a check" },
      { href: "/companies", label: "Company profiles" },
      { href: "/community", label: "Community reports" },
      { href: "/assistant", label: "Assistant" },
    ],
  },
  {
    title: "Community",
    links: [
      { href: "/report", label: "Report a scam" },
      { href: "/community", label: "Posts and reports" },
      { href: "/guides", label: "Safety guides" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: "/login", label: "Sign in" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.06] bg-[#0b1530]">
      <div className="absolute inset-x-0 -top-px h-px bg-tri-mix opacity-50" aria-hidden />
      <div className="container relative grid gap-12 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="flex flex-col gap-4">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-fg-muted">
            Check companies, offers and messages before you trust them. Explainable results, moderated reports.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title} className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold text-fg">{col.title}</h2>
            {col.links.map((l) => (
              <Link key={l.href} href={l.href} className="w-fit text-sm text-fg-muted transition-colors hover:text-fg">
                {l.label}
              </Link>
            ))}
          </nav>
        ))}
      </div>
      <div className="container relative flex flex-col gap-2 pb-6 text-xs text-fg-dim md:flex-row md:items-center md:justify-between">
        <p>&copy; {new Date().getFullYear()} TrustCheck. Results are guidance, not legal findings.</p>
        <p>Reports are allegations until moderated.</p>
      </div>
      <p
        aria-hidden
        className="pointer-events-none select-none bg-gradient-to-b from-white/[0.09] to-transparent bg-clip-text text-center font-display text-[22vw] font-extrabold leading-[0.8] tracking-tighter text-transparent"
      >
        TrustCheck
      </p>
    </footer>
  );
}
