"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  ShieldX,
  AlertTriangle,
  CheckCircle2,
  Download,
  Flag,
  ArrowRight,
  Upload,
  Eye,
  Lock,
  Send,
  ChevronDown,
  Plus,
  CreditCard,
  Server,
  Scale,
  FileText,
  MapPin,
  AlertOctagon,
  BookOpen,
  Clock,
} from "lucide-react";

/* ─────────────── Animated Ticker ─────────────── */
function ThreatTicker() {
  const alerts = [
    "[CRITICAL ALERT] Spoofed WhatsApp recruiter targeting US/UK fresh graduates",
    "[ACTIVE RING] Advance fee counterfeit check scheme under 'NextGen Logistics LLC'",
    "[DOMAIN SEIZED] credential-harvesting endpoint: sso-trustcorp-auth.com",
    "[ACADEMY ALERT] Rogue AI Prompt Academy charging $1,400 wire",
  ];

  return (
    <div className="bg-[#07060D] border-b border-white/8 overflow-hidden py-2.5">
      <div className="relative flex overflow-x-hidden">
        <div className="animate-marquee whitespace-nowrap flex gap-10">
          {[...alerts, ...alerts].map((alert, i) => (
            <span key={i} className="text-xs font-mono flex items-center gap-2">
              <span className={`text-${alert.includes("CRITICAL") ? "red-400" : alert.includes("ACTIVE") ? "amber-400" : alert.includes("SEIZED") ? "orange-400" : "blue-400"}`}>
                ●
              </span>
              <span className="text-white/60">{alert}</span>
              <span className="text-white/20 ml-6">|</span>
            </span>
          ))}
        </div>
      </div>
      <style>{`
        .animate-marquee {
          animation: marquee 40s linear infinite;
        }
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}

/* ─────────────── Fraud Donut Chart ─────────────── */
function FraudDonutChart() {
  const segments = [
    { label: "Remote Job Spoofing", pct: 42, color: "#ef4444", offset: 0 },
    { label: "Advance Checks", pct: 28, color: "#f59e0b", offset: 42 },
    { label: "Diploma / AI Mills", pct: 18, color: "#8b5cf6", offset: 70 },
    { label: "Crypto Escrow", pct: 12, color: "#3b82f6", offset: 88 },
  ];

  const r = 54;
  const circ = 2 * Math.PI * r;

  let accumulatedOffset = 0;

  return (
    <div>
      <h4 className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-4">Fraud Vectors Distribution</h4>
      <div className="flex items-center gap-6">
        <svg width="140" height="140" viewBox="0 0 140 140" className="shrink-0">
          <circle cx="70" cy="70" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="18" />
          {segments.map((seg, i) => {
            const dashArray = (seg.pct / 100) * circ;
            const dashOffset = circ - dashArray;
            const rotateOffset = (accumulatedOffset / 100) * 360 - 90;
            accumulatedOffset += seg.pct;
            return (
              <circle
                key={i}
                cx="70" cy="70" r={r}
                fill="none"
                stroke={seg.color}
                strokeWidth="18"
                strokeDasharray={`${dashArray} ${circ}`}
                strokeDashoffset={dashOffset}
                transform={`rotate(${rotateOffset} 70 70)`}
                style={{ opacity: 0.85 }}
              />
            );
          })}
          <text x="70" y="68" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">4</text>
          <text x="70" y="82" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="8">vectors</text>
        </svg>
        <div className="space-y-2.5">
          {segments.map((seg) => (
            <div key={seg.label} className="flex items-center gap-2 text-xs">
              <span className="size-2.5 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
              <span className="text-white/60">{seg.label}</span>
              <span className="font-bold text-white ml-auto">{seg.pct}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Fraud Wizard ─────────────── */
function FraudWizard() {
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const categories = [
    { value: "fake_job", label: "Fake Job Offer" },
    { value: "fake_check", label: "Fake Check & Equipment Wire" },
    { value: "impersonation", label: "Executive / Recruiter Impersonation" },
    { value: "crypto", label: "Crypto Task Scam" },
  ];

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
    else {
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-500/25 bg-[#0a1510] p-6">
        <div className="text-center py-6">
          <div className="size-16 mx-auto mb-4 rounded-full border border-emerald-500/30 bg-emerald-500/15 flex items-center justify-center">
            <CheckCircle2 className="size-8 text-emerald-400" />
          </div>
          <h3 className="text-white font-bold text-lg mb-1">Dossier Registered</h3>
          <div className="font-mono text-emerald-400 text-sm font-semibold mb-3">#TC-8943</div>
          <p className="text-white/50 text-xs mb-4">Your evidence has been encrypted and queued for investigator review. You will be notified of status changes.</p>
          <button
            onClick={() => { setStep(1); setSubmitted(false); setCategory(""); }}
            className="text-xs text-white/40 hover:text-white transition-colors"
          >
            Submit another report
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0e0e18] p-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-white text-sm flex items-center gap-2">
          <Flag className="size-4 text-red-400" />
          Fraud Incident Report
        </h3>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                s <= step ? "bg-red-400 w-8" : "bg-white/15 w-4"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="text-xs text-white/40 mb-4">Step {step} of 4</div>

      {step === 1 && (
        <div className="space-y-3">
          <p className="text-sm text-white/70 mb-4">Select the incident category that best matches:</p>
          {categories.map((cat) => (
            <label key={cat.value} className="flex items-center gap-3 cursor-pointer group">
              <div className={`size-4 rounded-full border-2 flex items-center justify-center transition-colors ${
                category === cat.value ? "border-red-400 bg-red-400" : "border-white/30 group-hover:border-white/50"
              }`}>
                {category === cat.value && <div className="size-1.5 rounded-full bg-white" />}
              </div>
              <input
                type="radio"
                name="category"
                value={cat.value}
                checked={category === cat.value}
                onChange={(e) => setCategory(e.target.value)}
                className="sr-only"
              />
              <span className="text-sm text-white/70 group-hover:text-white transition-colors">{cat.label}</span>
            </label>
          ))}
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <p className="text-sm text-white/70 mb-2">Offender details:</p>
          <div>
            <label className="block text-xs text-white/40 mb-1.5">Company / Organization Name</label>
            <input
              type="text"
              placeholder="e.g. NextGen Logistics LLC"
              className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-red-500/40"
            />
          </div>
          <div>
            <label className="block text-xs text-white/40 mb-1.5">Contact / Recruiter</label>
            <input
              type="text"
              placeholder="Name, email, or phone"
              className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-red-500/40"
            />
          </div>
          <div>
            <label className="block text-xs text-white/40 mb-1.5">Crypto Address (if applicable)</label>
            <input
              type="text"
              placeholder="BTC/ETH/TRC-20 address"
              className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-mono text-white placeholder:text-white/30 focus:outline-none focus:border-red-500/40"
            />
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div className="rounded-lg border border-dashed border-white/20 bg-white/4 p-5 text-center cursor-pointer hover:border-red-400/30 transition-colors">
            <Upload className="mx-auto size-5 text-white/30 mb-2" />
            <p className="text-xs text-white/50">Drop screenshots, documents, or recordings</p>
            <p className="text-xs text-white/25 mt-1">Max 50MB</p>
          </div>
          <div>
            <label className="block text-xs text-white/40 mb-1.5">Evidence Narrative</label>
            <textarea
              rows={4}
              placeholder="Describe how the scam operated, timeline, communication methods, and any other relevant details..."
              className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-red-500/40 resize-none"
            />
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-4">
          <div className="rounded-xl border border-white/8 bg-white/4 p-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <div
                onClick={() => setAnonymous(!anonymous)}
                className={`mt-0.5 size-5 rounded border-2 flex items-center justify-center transition-colors shrink-0 ${
                  anonymous ? "border-red-400 bg-red-400" : "border-white/30"
                }`}
              >
                {anonymous && <CheckCircle2 className="size-3 text-white" />}
              </div>
              <div>
                <div className="text-sm font-medium text-white">Submit Anonymously</div>
                <div className="text-xs text-white/40 mt-0.5">Your identity will be anonymized via zero-knowledge token. Only your submission metadata is logged.</div>
              </div>
            </label>
          </div>
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/8 p-4">
            <div className="flex items-start gap-2">
              <AlertTriangle className="size-4 text-amber-400 mt-0.5 shrink-0" />
              <p className="text-xs text-amber-200/70">
                By submitting, you confirm this is a good-faith report. Fraudulent submissions violate TrustCheck ToS and may be referred to authorities.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 flex gap-3">
        {step > 1 && (
          <button
            onClick={() => setStep(step - 1)}
            className="flex-1 rounded-lg border border-white/15 py-2.5 text-sm font-medium text-white/60 hover:bg-white/5 hover:text-white transition-colors"
          >
            Back
          </button>
        )}
        <button
          onClick={handleNext}
          disabled={step === 1 && !category}
          className="flex-1 rounded-lg bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed py-2.5 text-sm font-semibold text-white transition-colors flex items-center justify-center gap-2"
        >
          {step === 4 ? (
            <><Send className="size-4" /> Dispatch Dossier</>
          ) : (
            <>Continue <ArrowRight className="size-4" /></>
          )}
        </button>
      </div>
    </div>
  );
}

/* ─────────────── Main Component ─────────────── */
export function ScamDbPage() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filterPills = [
    { id: "all", label: "All Vectors" },
    { id: "fake_job", label: "Fake Job / Internship" },
    { id: "advance_fee", label: "Advance Fee / Fake Check" },
    { id: "crypto", label: "Crypto & Task Scam" },
    { id: "phishing", label: "Phishing Domain" },
    { id: "cert_mill", label: "Certificate Mill" },
  ];

  return (
    <div className="min-h-screen bg-[#09090f] text-white">
      {/* ── Threat Ticker ── */}
      <ThreatTicker />

      {/* ── Hero Banner ── */}
      <section className="bg-[#0d0d14] border-b border-white/8">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Left */}
            <div className="lg:col-span-8 space-y-6">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-red-500/25 bg-red-500/10 px-3 py-1 text-xs text-red-300">
                  <span className="size-1.5 rounded-full bg-red-400 animate-pulse" />
                  Live Threat Intelligence Feed
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
                  Global Scam Database &{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-orange-400">
                    Threat Telemetry
                  </span>
                </h1>
                <p className="text-white/55 mt-3 leading-relaxed max-w-2xl">
                  Community-sourced, investigator-verified dossiers on active fraud operations. Submit evidence,
                  track threat actors, and protect yourself from sophisticated scam vectors targeting job seekers,
                  students, and enterprises.
                </p>
              </div>

              {/* Metric Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Active Dossiers", value: "8,942", sub: "+14 today", color: "red" },
                  { label: "Domains Neutralized", value: "3,120", sub: "DNS Takedowns", color: "orange" },
                  { label: "Critical Threats", value: "184", sub: "High Exposure", color: "amber" },
                  { label: "Community Submissions", value: "24.8k", sub: "98.4% Verified", color: "emerald" },
                ].map(({ label, value, sub, color }) => (
                  <div key={label} className={`rounded-xl border border-${color}-500/20 bg-${color}-500/8 p-4`}>
                    <div className={`text-2xl font-bold text-${color}-300`}>{value}</div>
                    <div className="text-xs text-white/50 mt-0.5">{label}</div>
                    <div className={`text-xs text-${color}-400/70 mt-1`}>{sub}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Submit CTA */}
            <div className="lg:col-span-4">
              <div className="rounded-2xl border border-white/15 bg-[#111118] p-6">
                <div className="size-10 rounded-xl bg-red-500/15 border border-red-500/25 flex items-center justify-center mb-4">
                  <AlertOctagon className="size-5 text-red-400" />
                </div>
                <h3 className="font-bold text-white text-lg mb-2">Encountered Fraud?</h3>
                <p className="text-sm text-white/50 mb-5">
                  Submit your evidence anonymously. Our investigators will verify and add it to the global threat database within 48 hours.
                </p>
                <Link
                  href="/report"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 hover:bg-red-500 py-3 text-sm font-semibold text-white transition-colors"
                >
                  <Upload className="size-4" />
                  Submit Evidence Dossier
                </Link>
                <p className="text-center text-xs text-white/30 mt-3">Zero-knowledge anonymization available</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Filter Console ── */}
      <div className="bg-[#0a0a10] border-b border-white/8 sticky top-0 z-30">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          {/* Search */}
          <div className="relative mb-3">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-white/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by spoofed company, domain, BTC/ETH address..."
              className="w-full rounded-xl border border-white/12 bg-white/5 pl-11 pr-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-red-500/40 focus:ring-1 focus:ring-red-500/20"
            />
          </div>

          {/* Filter row */}
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
            {filterPills.map((pill) => (
              <button
                key={pill.id}
                onClick={() => setActiveFilter(pill.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeFilter === pill.id
                    ? "bg-red-500 text-white"
                    : "border border-white/15 text-white/60 hover:bg-white/8 hover:text-white"
                }`}
              >
                {pill.label}
              </button>
            ))}

            <div className="ml-auto flex items-center gap-2 shrink-0">
              <div className="relative">
                <select className="appearance-none rounded-lg border border-white/12 bg-white/5 pl-3 pr-7 py-1.5 text-xs text-white/60 focus:outline-none">
                  <option className="bg-[#0a0a10]">All Severity</option>
                  <option className="bg-[#0a0a10]">Critical</option>
                  <option className="bg-[#0a0a10]">High</option>
                  <option className="bg-[#0a0a10]">Moderate</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 size-3 text-white/40" />
              </div>
              <div className="relative">
                <select className="appearance-none rounded-lg border border-white/12 bg-white/5 pl-3 pr-7 py-1.5 text-xs text-white/60 focus:outline-none">
                  <option className="bg-[#0a0a10]">Most Recent</option>
                  <option className="bg-[#0a0a10]">Last 24h</option>
                  <option className="bg-[#0a0a10]">Last Week</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 size-3 text-white/40" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Grid ── */}
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-12 gap-8">

          {/* ── LEFT COLUMN ── */}
          <div className="lg:col-span-8 space-y-6">

            {/* Case #TC-8941 — CRITICAL */}
            <article className="rounded-2xl border border-red-500/30 bg-[#140d0d] p-6">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="rounded-full bg-red-500/20 border border-red-500/40 px-3 py-0.5 text-xs font-bold text-red-300">
                      CRITICAL
                    </span>
                    <span className="text-xs font-mono text-white/30">#TC-8941</span>
                  </div>
                  <h2 className="text-base font-bold text-white leading-snug">
                    Deceptive Remote Data Entry & Operations Specialist impersonating Apex Dynamics Inc.
                  </h2>
                </div>
                <ShieldX className="size-5 text-red-400 shrink-0 mt-0.5" />
              </div>

              {/* Evidence Image Placeholders */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                {["Chat Transcript Specimen", "Counterfeit Check Specimen"].map((label) => (
                  <div
                    key={label}
                    className="relative h-36 rounded-xl border border-white/8 bg-white/4 flex flex-col items-center justify-center gap-2 group overflow-hidden"
                  >
                    <FileText className="size-7 text-white/15" />
                    <span className="text-xs text-white/25">{label}</span>
                    <div className="absolute inset-0 bg-gradient-to-t from-red-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                ))}
              </div>

              {/* Telemetry Strip */}
              <div className="rounded-xl border border-white/8 bg-white/4 p-4 mb-5">
                <div className="grid grid-cols-3 gap-4 text-xs">
                  <div>
                    <div className="text-white/35 mb-1">Domain</div>
                    <div className="font-mono text-red-300 font-medium">apex-dynamics-careers.net</div>
                  </div>
                  <div>
                    <div className="text-white/35 mb-1">IP Address</div>
                    <div className="font-mono text-white/70">194.26.29.114</div>
                  </div>
                  <div>
                    <div className="text-white/35 mb-1">Victim Count</div>
                    <div className="font-bold text-red-300">142</div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 px-4 py-2 text-xs font-medium text-white/70 hover:text-white transition-colors">
                  <Download className="size-3.5" />
                  Export Telemetry (.JSON)
                </button>
                <button className="flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-500 px-4 py-2 text-xs font-semibold text-white transition-colors">
                  View Full Case <ArrowRight className="size-3.5" />
                </button>
              </div>
            </article>

            {/* Case #TC-8939 — HIGH CAUTION */}
            <article className="rounded-2xl border border-amber-500/25 bg-[#13100a] p-6">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="rounded-full bg-amber-500/20 border border-amber-500/40 px-3 py-0.5 text-xs font-bold text-amber-300">
                      HIGH CAUTION
                    </span>
                    <span className="text-xs font-mono text-white/30">#TC-8939</span>
                  </div>
                  <h2 className="text-base font-bold text-white leading-snug">
                    Unaccredited Executive AI Prompt Engineering Diploma Guaranteeing $120k Starting Salary
                  </h2>
                </div>
                <AlertTriangle className="size-5 text-amber-400 shrink-0 mt-0.5" />
              </div>

              {/* Investigation Badges */}
              <div className="grid grid-cols-3 gap-3 mb-5">
                {[
                  { icon: Scale, label: "Regulatory Flag", value: "UK ASA & FTC", color: "red" },
                  { icon: MapPin, label: "Fictitious Address", value: "25 Canada Square", color: "amber" },
                  { icon: CreditCard, label: "Merchant Redirection", value: "WINPAY-CYPRUS", color: "purple" },
                ].map(({ icon: Icon, label, value, color }) => (
                  <div key={label} className={`rounded-xl border border-${color}-500/20 bg-${color}-500/8 p-3 text-center`}>
                    <Icon className={`size-4 text-${color}-400 mx-auto mb-1.5`} />
                    <div className="text-xs text-white/40 mb-0.5">{label}</div>
                    <div className={`text-xs font-bold text-${color}-300`}>{value}</div>
                  </div>
                ))}
              </div>

              {/* Telemetry */}
              <div className="rounded-xl border border-white/8 bg-white/4 p-4 mb-5">
                <div className="grid grid-cols-3 gap-4 text-xs">
                  <div>
                    <div className="text-white/35 mb-1">Domain</div>
                    <div className="font-mono text-amber-300 font-medium text-xs">omniskill-certifications.edu.scam</div>
                  </div>
                  <div>
                    <div className="text-white/35 mb-1">Crypto Address</div>
                    <div className="font-mono text-white/50 text-xs truncate">TRC20: TKr4Uj...9mVx</div>
                  </div>
                  <div>
                    <div className="text-white/35 mb-1">Total Loss</div>
                    <div className="font-bold text-amber-300">$78,500</div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 px-4 py-2 text-xs font-medium text-white/70 hover:text-white transition-colors">
                  <Plus className="size-3.5" />
                  Submit Counter-Evidence
                </button>
                <button className="flex items-center gap-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 px-4 py-2 text-xs font-semibold text-white transition-colors">
                  View Full Case <ArrowRight className="size-3.5" />
                </button>
              </div>
            </article>

            {/* Compact Threat Rows */}
            <div className="rounded-2xl border border-white/10 bg-[#0e0e18] overflow-hidden">
              <div className="border-b border-white/8 px-5 py-3">
                <h3 className="text-sm font-semibold text-white/70">Recent Threat Intelligence</h3>
              </div>
              {[
                {
                  severity: "CRITICAL",
                  title: "Fake AWS Cloud Engineer Offer (Wire Fraud)",
                  age: "48m ago",
                  color: "red",
                },
                {
                  severity: "MODERATE",
                  title: "TikTok Task Completion / USDT Escalation",
                  age: "2h ago",
                  color: "amber",
                },
                {
                  severity: "ANALYZING",
                  title: "Unregistered Medical Transcriptionist Internship",
                  age: "5h ago",
                  color: "blue",
                },
              ].map(({ severity, title, age, color }) => (
                <div key={title} className="flex items-center gap-4 px-5 py-3.5 border-b border-white/5 last:border-0 hover:bg-white/3 transition-colors group">
                  <span className={`shrink-0 rounded-full border border-${color}-500/30 bg-${color}-500/15 px-2.5 py-0.5 text-xs font-bold text-${color}-300`}>
                    {severity}
                  </span>
                  <span className="flex-1 text-sm text-white/70 group-hover:text-white transition-colors">{title}</span>
                  <span className="text-xs text-white/30 shrink-0">{age}</span>
                  <ArrowRight className="size-4 text-white/20 group-hover:text-white/60 transition-colors shrink-0" />
                </div>
              ))}
            </div>
          </div>

          {/* ── RIGHT COLUMN ── */}
          <div className="lg:col-span-4 space-y-6">
            <FraudWizard />

            {/* Donut Chart */}
            <div className="rounded-2xl border border-white/10 bg-[#0e0e18] p-5">
              <FraudDonutChart />
            </div>
          </div>
        </div>
      </div>

      {/* ── Prevention Guides ── */}
      <section className="border-t border-white/8">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <BookOpen className="size-5 text-blue-400" />
            Fraud Prevention Guides
          </h2>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              {
                title: "Remote Interview Red Flags",
                desc: "10 behavioral and procedural warning signs that indicate a fake recruiter, ghost job, or social engineering attempt.",
                readTime: "5 min",
                icon: Eye,
                color: "red",
              },
              {
                title: "Cryptographic Signatures in Offer Letters",
                desc: "How authentic offer letters use digital signatures, what to verify, and why plain PDFs from free email providers should raise alarms.",
                readTime: "8 min",
                icon: Lock,
                color: "emerald",
              },
              {
                title: "Counterfeit Check Scams / Regulation CC",
                desc: "Understanding check clearing windows, how fraudsters exploit Regulation CC float periods, and how to safely handle unsolicited checks.",
                readTime: "6 min",
                icon: CreditCard,
                color: "amber",
              },
            ].map(({ title, desc, readTime, icon: Icon, color }) => (
              <Link
                key={title}
                href="/guides"
                className={`group rounded-2xl border border-white/10 bg-[#0e0e18] hover:border-${color}-500/30 hover:bg-${color}-500/5 p-5 transition-all duration-200 block`}
              >
                <div className={`size-10 mb-4 rounded-xl border border-${color}-500/25 bg-${color}-500/15 flex items-center justify-center`}>
                  <Icon className={`size-5 text-${color}-400`} />
                </div>
                <h3 className="font-semibold text-white text-sm mb-2 group-hover:text-white transition-colors">{title}</h3>
                <p className="text-xs text-white/50 leading-relaxed mb-3">{desc}</p>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-xs text-white/30">
                    <Clock className="size-3" />
                    {readTime} read
                  </span>
                  <span className={`text-xs text-${color}-400 group-hover:translate-x-0.5 transition-transform flex items-center gap-1`}>
                    Read guide <ArrowRight className="size-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── API CTA Strip ── */}
      <section className="bg-[#07060D] border-t border-white/8">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Server className="size-4 text-blue-400" />
                <span className="text-xs text-blue-400 font-medium uppercase tracking-wider">Enterprise API</span>
              </div>
              <h3 className="text-xl font-bold text-white mb-1">
                Ingest TrustCheck Threat Telemetry via Enterprise API
              </h3>
              <p className="text-white/50 text-sm">
                Programmatic access to 8,900+ case dossiers, real-time threat webhooks, and bulk domain/entity lookups.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/guides"
                className="rounded-xl border border-white/20 hover:border-white/30 bg-white/8 hover:bg-white/12 px-5 py-3 text-sm font-semibold text-white transition-colors"
              >
                Read API Docs
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-blue-600 hover:bg-blue-500 px-5 py-3 text-sm font-semibold text-white transition-colors flex items-center gap-2"
              >
                Request Enterprise Access
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
