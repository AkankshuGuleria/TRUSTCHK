"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ArrowLeft, ArrowRight, Check, ShieldCheck } from "lucide-react";
import { SCAM_TYPES } from "@/lib/data/sample";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Form = {
  scamType: string;
  title: string;
  description: string;
  organisation: string;
  domain: string;
  evidenceUrl: string;
  contact: string;
  paymentDemand: string;
  incidentDate: string;
  anonymous: boolean;
  reporterEmail: string;
  consent: boolean;
};

const INITIAL: Form = {
  scamType: "fake_job",
  title: "",
  description: "",
  organisation: "",
  domain: "",
  evidenceUrl: "",
  contact: "",
  paymentDemand: "",
  incidentDate: "",
  anonymous: true,
  reporterEmail: "",
  consent: false,
};

const STEPS = ["What happened", "Who was involved", "Review and send"];

function validateStep(step: number, f: Form): Record<string, string> {
  const e: Record<string, string> = {};
  if (step === 0) {
    if (f.title.trim().length < 6) e.title = "Give the report a short title (6+ characters)";
    if (f.description.trim().length < 30) e.description = "Describe what happened (30+ characters)";
  }
  if (step === 1 && f.evidenceUrl && !/^https?:\/\//i.test(f.evidenceUrl)) e.evidenceUrl = "Use a full http or https link";
  if (step === 2) {
    if (!f.anonymous && f.reporterEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.reporterEmail)) e.reporterEmail = "Enter a valid email";
    if (!f.consent) e.consent = "Please confirm the report is accurate";
  }
  return e;
}

export function ReportWizard() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [form, setForm] = useState<Form>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState<{ stored: boolean } | null>(null);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  const go = (next: number) => {
    if (next > step) {
      const e = validateStep(step, form);
      setErrors(e);
      if (Object.keys(e).length) return;
    }
    setDir(next > step ? 1 : -1);
    setStep(next);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (step < 2) return go(step + 1);
    const v = validateStep(2, form);
    setErrors(v);
    if (Object.keys(v).length) return;
    setSubmitting(true);
    setServerError(null);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, reporterEmail: form.anonymous ? "" : form.reporterEmail }),
      });
      const data = (await res.json().catch(() => ({}))) as { stored?: boolean; error?: string; fields?: Record<string, string> };
      if (!res.ok) {
        setErrors(data.fields ?? {});
        const firstStep = data.fields && (data.fields.title || data.fields.description || data.fields.scamType) ? 0 : step;
        if (firstStep !== step) {
          setDir(-1);
          setStep(firstStep);
        }
        setServerError(res.status === 429 ? "Too many reports from this connection. Please try again later." : data.error ?? "Could not send the report.");
        return;
      }
      setDone({ stored: Boolean(data.stored) });
    } catch {
      setServerError("Network error. Your report was not sent.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="glass-strong mx-auto max-w-2xl rounded-4xl p-10 text-center" role="status">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-mint/15 text-mint shadow-glow-mint">
          <ShieldCheck className="size-8" aria-hidden />
        </span>
        <h2 className="mt-6 font-display text-3xl font-bold text-fg">{done.stored ? "Report submitted for review." : "Demo report checked, not saved."}</h2>
        <p className="mx-auto mt-3 max-w-md text-fg-muted">
          {done.stored
            ? "It is now in the moderation queue. It will only be published after review, and your contact details are never shown publicly."
            : "Sample mode: your report was validated but not stored, because no database is connected."}
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/scams" className="rounded-full bg-white/10 px-5 py-2.5 text-sm text-fg hover:bg-white/15">
            View scam database
          </Link>
          <button
            type="button"
            onClick={() => {
              setForm(INITIAL);
              setStep(0);
              setDone(null);
            }}
            className="rounded-full px-5 py-2.5 text-sm text-fg-muted hover:text-fg"
          >
            Report another
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-2xl">
      {/* Progress */}
      <ol className="mb-8 grid grid-cols-3 gap-2" aria-label="Progress">
        {STEPS.map((label, i) => (
          <li key={label} className="flex flex-col gap-2" aria-current={i === step ? "step" : undefined}>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <motion.div className="h-full bg-tri-mix" initial={false} animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} />
            </div>
            <span className={cn("flex items-center gap-1.5 text-xs", i <= step ? "text-fg" : "text-fg-dim")}>
              {i < step ? <Check className="size-3.5 text-mint" aria-hidden /> : null}
              {label}
            </span>
          </li>
        ))}
      </ol>

      <div className="terminal-form relative overflow-hidden p-6 md:p-8">
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={step}
            custom={dir}
            initial={{ opacity: 0, x: dir * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -40 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-5"
          >
            {step === 0 ? (
              <>
                <SelectField id="r-type" label="Type of scam" options={SCAM_TYPES} value={form.scamType} onChange={(e) => set("scamType", e.target.value)} />
                <TextField id="r-title" label="Short title" required maxLength={160} placeholder="Internship asked for a kit fee" value={form.title} error={errors.title} onChange={(e) => set("title", e.target.value)} />
                <TextAreaField
                  id="r-desc"
                  label="What happened"
                  required
                  maxLength={5000}
                  rows={6}
                  placeholder="How they contacted you, what they promised, and what they asked for."
                  help="Do not include passwords, card numbers or ID numbers."
                  value={form.description}
                  error={errors.description}
                  onChange={(e) => set("description", e.target.value)}
                />
              </>
            ) : step === 1 ? (
              <>
                <TextField id="r-org" label="Organisation or person named" maxLength={160} placeholder="Name they used" value={form.organisation} onChange={(e) => set("organisation", e.target.value)} />
                <TextField id="r-domain" label="Website or domain" maxLength={200} placeholder="example-careers.site" value={form.domain} error={errors.domain} onChange={(e) => set("domain", e.target.value)} />
                <TextField id="r-evidence" label="Public evidence link" type="url" maxLength={2000} help="Link to a public post, company page or document. Remove personal information first." value={form.evidenceUrl} error={errors.evidenceUrl} onChange={e => set("evidenceUrl", e.target.value)} />
                <TextField id="r-contact" label="Email or number they used" maxLength={200} placeholder="hr.team@..." value={form.contact} onChange={(e) => set("contact", e.target.value)} />
                <div className="grid gap-5 sm:grid-cols-2">
                  <TextField id="r-pay" label="Payment asked for" maxLength={200} placeholder="2,500 INR" value={form.paymentDemand} onChange={(e) => set("paymentDemand", e.target.value)} />
                  <TextField id="r-date" label="Date it happened" type="date" value={form.incidentDate} error={errors.incidentDate} onChange={(e) => set("incidentDate", e.target.value)} />
                </div>
              </>
            ) : (
              <>
                <div className="rounded-3xl bg-ink-950/50 p-5 ring-1 ring-white/[0.06]">
                  <p className="text-xs text-fg-dim">{SCAM_TYPES.find((t) => t.value === form.scamType)?.label}</p>
                  <p className="mt-1 font-display text-lg font-bold text-fg">{form.title || "Untitled report"}</p>
                  <p className="mt-2 line-clamp-4 whitespace-pre-line text-sm text-fg-muted">{form.description}</p>
                  {form.organisation || form.domain ? <p className="mt-3 text-xs text-fg-dim">{[form.organisation, form.domain].filter(Boolean).join(", ")}</p> : null}
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-2xl p-1">
                  <input type="checkbox" checked={form.anonymous} onChange={(e) => set("anonymous", e.target.checked)} className="mt-1 size-4 accent-[#2FF3C5]" />
                  <span className="text-sm text-fg">
                    Submit anonymously
                    <span className="block text-xs text-fg-dim">Your email will not be stored. If signed in, your account is linked privately.</span>
                  </span>
                </label>
                {!form.anonymous ? (
                  <TextField
                    id="r-email"
                    label="Your email (private)"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    help="Only moderators can see this, to follow up if needed."
                    value={form.reporterEmail}
                    error={errors.reporterEmail}
                    onChange={(e) => set("reporterEmail", e.target.value)}
                  />
                ) : null}
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl p-1">
                  <input type="checkbox" checked={form.consent} onChange={(e) => set("consent", e.target.checked)} className="mt-1 size-4 accent-[#2FF3C5]" aria-invalid={errors.consent ? true : undefined} aria-describedby={errors.consent ? "consent-error" : undefined} />
                  <span className="text-sm text-fg">
                    This report is accurate to the best of my knowledge.
                    <span className="block text-xs text-fg-dim">Reports are moderated and may be edited to remove personal data before publishing.</span>
                  </span>
                </label>
                {errors.consent ? (
                  <p id="consent-error" role="alert" className="-mt-3 text-[13px] text-risk-high">
                    {errors.consent}
                  </p>
                ) : null}
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {serverError ? (
          <p role="alert" className="mt-5 flex items-start gap-2 rounded-2xl bg-risk-high/10 p-4 text-sm text-risk-high ring-1 ring-risk-high/25">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> {serverError}
          </p>
        ) : null}

        <div className="mt-8 flex items-center justify-between gap-3">
          {step > 0 ? (
            <Button type="button" variant="ghost" onClick={() => go(step - 1)}>
              <ArrowLeft className="size-4" aria-hidden /> Back
            </Button>
          ) : (
            <span />
          )}
          <Button type="submit" disabled={submitting}>
            {step < 2 ? (
              <>
                Continue <ArrowRight className="size-4" aria-hidden />
              </>
            ) : submitting ? (
              "Sending"
            ) : (
              "Send report"
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
