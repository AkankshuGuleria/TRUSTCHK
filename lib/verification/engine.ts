/**
 * TrustCheck verification engine.
 *
 * Deterministic, explainable rule-based analysis. Every point of risk is
 * traceable to a named signal with a human-readable reason. Pure TypeScript
 * with no server dependencies, so it runs in API routes and in the browser.
 *
 * It does NOT claim registry, WHOIS or review-platform facts: those sources
 * are reported as "unavailable" until an authorised provider is connected.
 */
import { ENTITY_FIELD } from "@/lib/data/categories";

export type RiskLevel = "low" | "moderate" | "high" | "critical" | "insufficient";
export type CheckStatus = "pass" | "warn" | "fail" | "unknown";

export type Signal = {
  id: string;
  label: string;
  detail: string;
  weight: number;
  kind: "positive" | "negative";
};

export type KnownScam = { id: string; title: string; organisation?: string; domain?: string };
export type KnownCompany = { slug: string; name: string; officialDomain?: string; status: string };

export type VerificationInput = { category: string; fields: Record<string, string> };

export type VerificationResult = {
  research?: import("./research").Research;
  category: string;
  entity: string;
  riskLevel: RiskLevel;
  riskScore: number;
  confidence: number;
  summary: string;
  signals: Signal[];
  checks: { label: string; status: CheckStatus; detail: string }[];
  sources: { name: string; status: "available" | "unavailable" | "not_provided"; detail: string }[];
  actions: string[];
  relatedReports: number;
  matchedReports: { id: string; title: string }[];
  matchedCompany?: { slug: string; name: string; status: string };
  checkedAt: string;
};

const MAX_TEXT = 6000;
const BASELINE = 22;

const FREE_MAIL = new Set([
  "gmail.com", "googlemail.com", "yahoo.com", "yahoo.co.in", "outlook.com", "hotmail.com", "live.com",
  "aol.com", "icloud.com", "proton.me", "protonmail.com", "rediffmail.com", "zoho.com", "gmx.com", "mail.com", "yandex.com",
]);

const RISKY_TLDS = new Set([
  "top", "xyz", "click", "loan", "work", "buzz", "rest", "icu", "live", "online", "site", "shop", "cfd", "sbs",
  "quest", "monster", "cam", "support", "gq", "tk", "ml", "cf", "ga", "zip", "mov", "country", "kim",
]);

const SHORTENERS = new Set([
  "bit.ly", "tinyurl.com", "t.co", "goo.gl", "cutt.ly", "rb.gy", "is.gd", "t.me", "shorturl.at", "tiny.cc", "ow.ly", "rebrand.ly",
]);

const SECOND_LEVEL = new Set(["co", "ac", "gov", "nic", "org", "net", "edu", "com", "res", "gen", "firm", "ind"]);

/** Brands commonly impersonated in recruitment and payment scams, with their real registrable domains. */
const BRANDS: Record<string, string[]> = {
  google: ["google.com", "google.co.in"],
  microsoft: ["microsoft.com"],
  amazon: ["amazon.com", "amazon.in", "amazon.jobs"],
  apple: ["apple.com"],
  paypal: ["paypal.com"],
  infosys: ["infosys.com"],
  tcs: ["tcs.com"],
  wipro: ["wipro.com"],
  accenture: ["accenture.com"],
  deloitte: ["deloitte.com"],
  cognizant: ["cognizant.com"],
  linkedin: ["linkedin.com"],
  naukri: ["naukri.com"],
  indeed: ["indeed.com"],
  flipkart: ["flipkart.com", "flipkartcareers.com"],
  netflix: ["netflix.com"],
  facebook: ["facebook.com"],
  instagram: ["instagram.com"],
};

const OFFICIAL_SECTOR = /\.(gov|gov\.in|nic\.in|edu|ac\.in|ac\.uk|edu\.au|gov\.uk)$/i;

const RE = {
  payment:
    /\b(registration|processing|release|security|refundable|onboarding|training|kit|application|verification|joining)\s+(fee|fees|charge|charges|deposit|amount)\b|\bpay(ing|ment)?\s+(of\s+)?(rs\.?|inr|usd|₹|\$)\s?\d|\bdeposit\s+(of\s+)?(rs\.?|inr|usd|₹|\$)?\s?\d|\btransfer\s+(the\s+)?(amount|fee|money)\b/i,
  credentials:
    /\b(otp|one[\s-]time\s+password|cvv|atm\s+pin|upi\s+pin|password|bank\s+(login|details|credentials)|net\s?banking|aadhaar|aadhar|pan\s+card|ssn|social\s+security)\b/i,
  urgency:
    /\b(urgent(ly)?|immediately|asap|within\s+\d{1,2}\s?(hours?|hrs?|minutes?|mins?)|today\s+only|last\s+chance|limited\s+(seats|slots|vacancies)|act\s+now|expires?\s+(today|soon|tonight)|final\s+reminder)\b/i,
  tooGood:
    /\b(guaranteed\s+(job|placement|income|selection|returns?)|100\s?%\s+(placement|job|guarantee|guaranteed)|no\s+interview|without\s+(any\s+)?interview|earn\s+(rs\.?|inr|₹|\$)\s?\d|daily\s+(income|payout|earnings)|work\s+from\s+home\s+and\s+earn|no\s+experience\s+(needed|required))\b/i,
  unsolicitedWin:
    /\b(congratulations|you\s+have\s+been\s+selected|you('ve|\s+have)\s+won|you\s+are\s+shortlisted)\b[\s\S]{0,120}\b(award|scholarship|prize|offer|position|internship|job)\b/i,
  chatOnly: /\b(whatsapp|telegram)\b/i,
  oddPayment: /\b(gift\s?cards?|bitcoin|crypto(currency)?|usdt|upi\s+id|google\s+pay|paytm|western\s+union)\b/i,
  email: /[a-z0-9._%+-]{1,64}@([a-z0-9-]{1,63}(?:\.[a-z0-9-]{1,63}){0,4}\.[a-z]{2,24})/gi,
  url: /\b(?:https?:\/\/|www\.)[^\s<>"'()]{1,300}/gi,
  bareDomain: /\b[a-z0-9][a-z0-9-]{0,62}(?:\.[a-z0-9-]{1,63}){0,3}\.[a-z]{2,24}\b/gi,
  ip: /^\d{1,3}(\.\d{1,3}){3}$/,
  cin: /^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/,
};

export function normalise(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function tokens(s: string): string[] {
  return normalise(s)
    .split(" ")
    .filter((t) => t.length >= 4 && !["private", "limited", "solutions", "systems", "services", "global", "group", "india", "technologies", "company"].includes(t));
}

export function hostnameOf(raw: string): string | null {
  const value = raw.trim().replace(/[),.;]+$/, "");
  if (!value) return null;
  try {
    const withScheme = /^[a-z]+:\/\//i.test(value) ? value : `http://${value}`;
    const host = new URL(withScheme).hostname.toLowerCase().replace(/^www\./, "");
    return host.includes(".") ? host : null;
  } catch {
    return null;
  }
}

export function registrableDomain(host: string): string {
  const parts = host.split(".");
  if (parts.length <= 2) return host;
  const sld = parts[parts.length - 2];
  const tld = parts[parts.length - 1];
  if (tld.length === 2 && SECOND_LEVEL.has(sld)) return parts.slice(-3).join(".");
  return parts.slice(-2).join(".");
}

type Extracted = { hosts: { host: string; https: boolean; raw: string }[]; emailDomains: string[] };

function extract(text: string, fields: Record<string, string>): Extracted {
  const hosts = new Map<string, { host: string; https: boolean; raw: string }>();
  const emailDomains = new Set<string>();

  for (const m of text.matchAll(RE.email)) emailDomains.add(m[1].toLowerCase());

  const withoutEmails = text.replace(RE.email, " ");
  for (const m of withoutEmails.matchAll(RE.url)) {
    const host = hostnameOf(m[0]);
    if (host) hosts.set(host, { host, https: m[0].toLowerCase().startsWith("https://"), raw: m[0] });
  }
  const urlFields = ["domain", "url"];
  for (const key of urlFields) {
    const v = fields[key];
    if (!v) continue;
    const host = hostnameOf(v);
    if (host && !hosts.has(host)) hosts.set(host, { host, https: v.trim().toLowerCase().startsWith("https://"), raw: v });
  }
  for (const m of withoutEmails.replace(RE.url, " ").matchAll(RE.bareDomain)) {
    const host = m[0].toLowerCase().replace(/^www\./, "");
    const tld = host.split(".").pop() ?? "";
    if (/^\d+$/.test(tld)) continue;
    if (!hosts.has(host)) hosts.set(host, { host, https: false, raw: m[0] });
  }
  // Raw IP URLs
  for (const m of text.matchAll(/https?:\/\/(\d{1,3}(?:\.\d{1,3}){3})/gi)) {
    hosts.set(m[1], { host: m[1], https: m[0].startsWith("https"), raw: m[0] });
  }

  return { hosts: [...hosts.values()].slice(0, 12), emailDomains: [...emailDomains].slice(0, 6) };
}

/** Brand-lookalike, bait-word and noisy-structure checks shared by link and email domains. */
function structureSignals(host: string, add: (s: Signal) => void): boolean {
  let risky = false;
  const reg = registrableDomain(host);
  for (const [brand, official] of Object.entries(BRANDS)) {
    if (host.includes(brand) && !official.includes(reg)) {
      add({ id: "lookalike", kind: "negative", weight: 26, label: "Possible brand impersonation", detail: `${host} contains "${brand}" but is not one of its official domains.` });
      risky = true;
    }
  }
  if (/(^|[.-])(careers|hr|jobs|offer|offers|verify|secure|login|support|recruit)-|-(careers|hr|jobs|offer|offers|verify|secure|login|support|recruit)(\.|$)/.test(host))
    add({ id: "bait_words", kind: "negative", weight: 8, label: "Bait words in domain", detail: `${host} pads a name with words like careers, hr or verify.` });
  const label = reg.split(".")[0];
  if ((label.match(/-/g) ?? []).length >= 2 || (label.match(/\d/g) ?? []).length >= 4)
    add({ id: "noisy_domain", kind: "negative", weight: 6, label: "Unusual domain structure", detail: `${reg} uses many hyphens or digits.` });
  return risky;
}

function entityFor(input: VerificationInput): string {
  const key = ENTITY_FIELD[input.category];
  const primary = (key && input.fields[key]) || Object.values(input.fields).find((v) => v?.trim());
  const value = (primary ?? "").trim().replace(/\s+/g, " ");
  if (!value) return "Untitled check";
  if (input.category === "message") return value.length > 48 ? `${value.slice(0, 48)}...` : value;
  return value.slice(0, 120);
}

export function analyze(
  input: VerificationInput,
  ctx: { scams?: KnownScam[]; companies?: KnownCompany[]; now?: Date } = {},
): VerificationResult {
  const fields: Record<string, string> = {};
  for (const [k, v] of Object.entries(input.fields ?? {})) {
    if (typeof v === "string" && v.trim()) fields[k] = v.slice(0, MAX_TEXT);
  }
  const category = input.category;
  const text = Object.values(fields).join("\n").slice(0, MAX_TEXT);
  // Remove explicit safety advice before detecting requests. Mere mentions of
  // a password or fee must not be presented as demands.
  const requestText = text
    .replace(/\b(?:never|do not|don't)\s+(?:share|send|provide|disclose|pay)\b[^.!?\n]*(?:[.!?]|$)/gi, " ")
    .replace(/\b(?:no|zero)\s+(?:registration|processing|application|joining|training|security)\s+(?:fees?|charges?|deposit)(?:\s+(?:is|are))?(?:\s+(?:required|charged|needed))?/gi, " ");
  const companyName = fields.company || fields.provider || fields.issuer || fields.claims || "";
  const { hosts, emailDomains } = extract(text, fields);

  const signals: Signal[] = [];
  const add = (s: Signal) => {
    if (!signals.some((x) => x.id === s.id)) signals.push(s);
  };

  // --- Language signals -----------------------------------------------------
  if (RE.payment.test(requestText))
    add({ id: "payment", kind: "negative", weight: 30, label: "Upfront payment demanded", detail: "Mentions a fee, deposit or transfer before work or an award begins. Legitimate employers and scholarships do not charge to participate." });
  if (RE.credentials.test(requestText) && /\b(share|send|provide|enter|submit|confirm|give|upload|verify|need|require|otp)\b/i.test(requestText))
    add({ id: "credentials", kind: "negative", weight: 28, label: "Requests sensitive credentials", detail: "Asks for OTPs, passwords, card details or identity documents. No genuine offer needs these up front." });
  if (RE.tooGood.test(text))
    add({ id: "too_good", kind: "negative", weight: 18, label: "Too-good-to-be-true promise", detail: "Guaranteed placement, no-interview selection or fixed daily earnings are classic lures." });
  if (RE.urgency.test(text))
    add({ id: "urgency", kind: "negative", weight: 12, label: "Pressure and urgency", detail: "Deadlines measured in hours are designed to stop you from checking." });
  if (category !== "company" && RE.unsolicitedWin.test(text))
    add({ id: "unsolicited", kind: "negative", weight: 10, label: "Unsolicited selection", detail: "Congratulates you on an award or role, often one you never applied for." });
  if (RE.oddPayment.test(text))
    add({ id: "odd_payment", kind: "negative", weight: 12, label: "Unusual payment channel", detail: "Gift cards, crypto or personal UPI IDs are hard to trace and rarely used by real organisations." });
  if (RE.chatOnly.test(text))
    add({ id: "chat_only", kind: "negative", weight: 8, label: "Chat-app only contact", detail: "Recruitment run entirely over WhatsApp or Telegram is a common scam pattern." });

  // --- Domain signals -------------------------------------------------------
  let riskyDomain = false;
  for (const { host, https } of hosts) {
    if (RE.ip.test(host)) {
      add({ id: "raw_ip", kind: "negative", weight: 22, label: "Link points to a raw IP address", detail: `Uses ${host} instead of a named domain, which hides who runs the site.` });
      riskyDomain = true;
      continue;
    }
    const reg = registrableDomain(host);
    const tld = host.split(".").pop() ?? "";
    if (SHORTENERS.has(reg) || SHORTENERS.has(host)) {
      add({ id: "shortener", kind: "negative", weight: 14, label: "Shortened link", detail: `${host} hides the real destination of the link.` });
      riskyDomain = true;
    }
    if (RISKY_TLDS.has(tld)) {
      add({ id: "risky_tld", kind: "negative", weight: 12, label: "High-abuse domain ending", detail: `.${tld} domains are cheap to register and over-represented in scam reports.` });
      riskyDomain = true;
    }
    if (structureSignals(host, add)) riskyDomain = true;
    if (!https && /^http:\/\//i.test(hosts.find((h) => h.host === host)?.raw ?? ""))
      add({ id: "no_https", kind: "negative", weight: 6, label: "Link is not encrypted", detail: `${host} is linked over plain HTTP.` });
    if (OFFICIAL_SECTOR.test(host))
      add({ id: "official_sector", kind: "positive", weight: -14, label: "Government or academic domain", detail: `${host} uses a restricted government or education domain ending.` });
    if (https && !riskyDomain && !RE.ip.test(host))
      add({ id: "https", kind: "positive", weight: -4, label: "Encrypted link", detail: `${host} is linked over HTTPS.` });
  }

  // --- Sender identity ------------------------------------------------------
  const businessContext = ["job", "internship", "company", "email", "training", "scholarship"].includes(category);
  const companyTokens = tokens(companyName);
  for (const d of emailDomains) {
    if (FREE_MAIL.has(d) && businessContext) {
      add({ id: "free_mail", kind: "negative", weight: 16, label: "Free email provider", detail: `Contact uses ${d}. Organisations normally recruit from their own domain.` });
    } else if (!FREE_MAIL.has(d)) {
      const tld = d.split(".").pop() ?? "";
      if (RISKY_TLDS.has(tld))
        add({ id: "risky_tld", kind: "negative", weight: 12, label: "High-abuse domain ending", detail: `.${tld} domains are cheap to register and over-represented in scam reports.` });
      structureSignals(d, add);
      if (companyTokens.length) {
        const matches = companyTokens.some((t) => d.replace(/[^a-z0-9]/g, "").includes(t));
        if (matches)
          add({ id: "sender_match", kind: "positive", weight: -10, label: "Sender matches organisation", detail: `${d} contains the organisation's name.` });
        else
          add({ id: "sender_mismatch", kind: "negative", weight: 10, label: "Sender does not match organisation", detail: `${d} does not contain "${companyName.trim()}".` });
      }
    }
  }

  // --- Registration number --------------------------------------------------
  const reg = fields.registration?.trim().toUpperCase();
  if (reg) {
    if (RE.cin.test(reg))
      add({ id: "cin_format", kind: "positive", weight: -6, label: "Valid registration number format", detail: "Matches the Indian CIN format. Format only: the registry itself is not queried." });
    else if (!/^[A-Z0-9-]{5,24}$/.test(reg))
      add({ id: "bad_reg", kind: "negative", weight: 8, label: "Registration number looks malformed", detail: "Contains characters or a length no common registry uses." });
  }

  // --- Platform data --------------------------------------------------------
  const allDomains = new Set([...hosts.map((h) => registrableDomain(h.host)), ...emailDomains.map(registrableDomain)]);
  const textNorm = normalise(text);
  const matchedReports = (ctx.scams ?? [])
    .filter((s) => {
      const domainHit = s.domain && !SHORTENERS.has(s.domain) && allDomains.has(registrableDomain(s.domain));
      const orgNorm = s.organisation ? normalise(s.organisation) : "";
      const orgHit = orgNorm.length >= 6 && !orgNorm.startsWith("unknown") && textNorm.includes(orgNorm);
      return domainHit || orgHit;
    })
    .map((s) => ({ id: s.id, title: s.title }));
  if (matchedReports.length)
    add({ id: "reported", kind: "negative", weight: 35, label: "Matches community scam reports", detail: `${matchedReports.length} moderated report${matchedReports.length > 1 ? "s" : ""} mention this organisation or domain.` });

  const matched = (ctx.companies ?? []).find((c) => {
    const nameHit = companyName && normalise(c.name) === normalise(companyName);
    const domainHit = c.officialDomain && allDomains.has(registrableDomain(c.officialDomain));
    return nameHit || domainHit;
  });
  if (matched) {
    if (matched.status === "verified") {
      const domainMismatch =
        matched.officialDomain &&
        hosts.length + emailDomains.filter((d) => !FREE_MAIL.has(d)).length > 0 &&
        !allDomains.has(registrableDomain(matched.officialDomain));
      if (domainMismatch) {
        add({ id: "profile_domain_mismatch", kind: "negative", weight: 20, label: "Domain differs from verified profile", detail: `${matched.name} officially uses ${matched.officialDomain}. The domain you provided is different.` });
        // A name that merely appears inside a different domain is a lookalike, not a match.
        const i = signals.findIndex((s) => s.id === "sender_match");
        if (i >= 0) signals.splice(i, 1);
      } else
        add({ id: "verified_profile", kind: "positive", weight: -18, label: "Matches a verified company profile", detail: `${matched.name} has a verified TrustCheck profile.` });
    } else if (matched.status === "flagged") {
      add({ id: "flagged_profile", kind: "negative", weight: 24, label: "Company profile is flagged", detail: `${matched.name} is flagged after repeated community reports.` });
    } else if (matched.status === "disputed") {
      add({ id: "disputed_profile", kind: "negative", weight: 8, label: "Company profile is disputed", detail: `${matched.name} has disputed information on file.` });
    }
  }

  const negatives = signals.filter((s) => s.kind === "negative");
  if (text.length >= 80 && !negatives.some((s) => ["payment", "credentials", "urgency", "too_good"].includes(s.id)))
    add({ id: "calm_language", kind: "positive", weight: -6, label: "No pressure or payment language", detail: "No fee demands, credential requests or deadline pressure were found in the text." });

  // --- Scoring --------------------------------------------------------------
  const sum = signals.reduce((acc, s) => acc + s.weight, BASELINE);
  const riskScore = Math.round(Math.min(100, Math.max(0, sum)));

  const filled = Object.keys(fields).length;
  const thin = !matched && ((text.length < 40 && hosts.length === 0 && emailDomains.length === 0) || (category === "company" && negatives.length === 0));
  let riskLevel: RiskLevel;
  if (thin && negatives.length === 0) riskLevel = "insufficient";
  else if (riskScore < 25) riskLevel = "low";
  else if (riskScore < 50) riskLevel = "moderate";
  else if (riskScore < 75) riskLevel = "high";
  else riskLevel = "critical";

  let confidence = 30 + Math.min(filled, 3) * 8 + Math.min(signals.length, 8) * 3;
  if (hosts.length || emailDomains.length) confidence += 8;
  if (text.length >= 120) confidence += 8;
  if (matched || matchedReports.length) confidence += 6;
  confidence = riskLevel === "insufficient" ? Math.min(confidence, 30) : Math.min(confidence, 88);

  signals.sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight));
  const negSorted = signals.filter((s) => s.kind === "negative");

  const summary =
    riskLevel === "insufficient"
      ? "Identity remains unverified. The supplied details do not establish whether this company or offer is genuine. Review public sources and confirm the legal entity through an official registry."
      : negSorted.length === 0
        ? "No risk signals found in the details provided. Registry and domain-age data are not connected, so treat this as a first pass, not a guarantee."
        : `${negSorted.length} risk signal${negSorted.length > 1 ? "s" : ""} found, led by: ${negSorted[0].label.toLowerCase()}.`;

  const has = (id: string) => signals.some((s) => s.id === id);
  const checks: VerificationResult["checks"] = [
    {
      label: "Identity",
      status: has("verified_profile") || has("sender_match") ? "pass" : has("lookalike") || has("profile_domain_mismatch") || has("flagged_profile") ? "fail" : has("free_mail") || has("sender_mismatch") ? "warn" : "unknown",
      detail: has("verified_profile") ? "Matches a verified profile" : has("lookalike") ? "Looks like impersonation" : has("free_mail") ? "Free email used for business" : has("sender_match") ? "Sender matches organisation" : "No identity evidence",
    },
    {
      label: "Domain",
      status: hosts.length === 0 && emailDomains.length === 0 ? "unknown" : riskyDomain || has("risky_tld") ? "fail" : has("bait_words") || has("noisy_domain") || has("no_https") ? "warn" : "pass",
      detail: hosts.length === 0 && emailDomains.length === 0 ? "No domain provided" : riskyDomain || has("risky_tld") ? "High-risk domain patterns" : "No risky domain patterns",
    },
    {
      label: "Language",
      status: text.length < 40 ? "unknown" : has("payment") || has("credentials") ? "fail" : has("urgency") || has("too_good") || has("odd_payment") ? "warn" : "pass",
      detail: has("payment") ? "Payment demand detected" : has("credentials") ? "Credential request detected" : text.length < 40 ? "Too little text to analyse" : has("urgency") || has("too_good") ? "Pressure tactics detected" : "No pressure or payment language",
    },
    {
      label: "Community reports",
      status: matchedReports.length ? "warn" : "unknown",
      detail: matchedReports.length ? `${matchedReports.length} matching report${matchedReports.length > 1 ? "s" : ""}` : "No matching reports",
    },
  ];

  const sources: VerificationResult["sources"] = [
    { name: "Pattern analysis", status: "available", detail: "Language, contact and link rules" },
    { name: "Domain heuristics", status: hosts.length || emailDomains.length ? "available" : "not_provided", detail: hosts.length || emailDomains.length ? `${hosts.length + emailDomains.length} domain(s) analysed` : "No domain supplied" },
    { name: "TrustCheck scam reports", status: "available", detail: `${ctx.scams?.length ?? 0} moderated reports searched` },
    { name: "Company profiles", status: "available", detail: `${ctx.companies?.length ?? 0} profiles searched` },
    { name: "Official company registry", status: "unavailable", detail: "No registry provider connected" },
    { name: "Domain age (WHOIS)", status: "unavailable", detail: "No WHOIS provider connected" },
  ];

  const actions: string[] = [];
  if (has("payment") || has("odd_payment")) actions.push("Do not pay any fee, deposit or kit charge.");
  if (has("credentials")) actions.push("Never share OTPs, passwords, card details or ID documents.");
  if (has("lookalike") || has("profile_domain_mismatch"))
    actions.push("Contact the real organisation through its official website, not the details in this message.");
  if (has("shortener") || has("raw_ip")) actions.push("Do not open the link. Ask for the full official URL instead.");
  if (riskLevel === "high" || riskLevel === "critical") actions.push("Report this to TrustCheck so others are warned.");
  if (riskLevel === "low") actions.push("Still confirm the offer in writing from an official address before sharing documents.");
  if (riskLevel === "moderate") actions.push("Ask for a written offer from an official domain and look up the company registry yourself.");
  if (riskLevel === "insufficient") actions.push("Add the website, contact address or full message text and run the check again.");
  actions.push("Search the scam database for the organisation and domain.");

  return {
    category,
    entity: entityFor({ category, fields }),
    riskLevel,
    riskScore,
    confidence,
    summary,
    signals,
    checks,
    sources,
    actions: [...new Set(actions)].slice(0, 6),
    relatedReports: matchedReports.length,
    matchedReports,
    matchedCompany: matched ? { slug: matched.slug, name: matched.name, status: matched.status } : undefined,
    checkedAt: (ctx.now ?? new Date()).toISOString(),
  };
}

export const RISK_META: Record<RiskLevel, { label: string; color: string; tone: string }> = {
  low: { label: "Low risk", color: "#2FF3C5", tone: "text-risk-low" },
  moderate: { label: "Moderate risk", color: "#FFB547", tone: "text-risk-moderate" },
  high: { label: "High risk", color: "#FF5470", tone: "text-risk-high" },
  critical: { label: "Critical risk", color: "#FF2D55", tone: "text-risk-critical" },
  insufficient: { label: "Insufficient data", color: "#8E8AA3", tone: "text-risk-none" },
};

/** Number of distinct named signals the engine can raise (kept in sync by tests). */
export const SIGNAL_COUNT = 27;
