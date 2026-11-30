export type FieldDef = {
  name: string;
  label: string;
  placeholder: string;
  kind: "text" | "email" | "url" | "textarea";
  required?: boolean;
  help?: string;
};

export type CategoryDef = {
  value: string;
  label: string;
  short: string;
  blurb: string;
  accent: "plasma" | "ember" | "mint";
  fields: FieldDef[];
};

/** The field that names the thing being checked, per category. */
export const ENTITY_FIELD: Record<string, string> = {
  company: "company",
  job: "company",
  internship: "company",
  training: "provider",
  course: "course",
  scholarship: "scholarship",
  email: "sender",
  website: "url",
  message: "message",
};

export const CATEGORIES: CategoryDef[] = [
  {
    value: "company",
    label: "Company",
    short: "Registration and reputation",
    blurb: "Check a company's identity, domain and community reports before you engage.",
    accent: "plasma",
    fields: [
      { name: "company", label: "Company name", placeholder: "Kestrel Analytics", kind: "text", required: true },
      { name: "domain", label: "Website or domain", placeholder: "kestrel-analytics.com", kind: "text" },
      { name: "registration", label: "Registration number", placeholder: "CIN, company number or registry ID", kind: "text", help: "Optional. Format is checked; registry ownership is not verified." },
    ],
  },
  {
    value: "job",
    label: "Job offer",
    short: "Employment legitimacy",
    blurb: "Spot fee demands, mismatched domains and too-good-to-be-true offers.",
    accent: "ember",
    fields: [
      { name: "company", label: "Hiring company", placeholder: "Halcyon Freight Systems", kind: "text", required: true },
      { name: "contact", label: "Recruiter email or phone", placeholder: "careers@halcyonfreight.com", kind: "text" },
      { name: "details", label: "Offer details", placeholder: "Paste the job post or offer letter text", kind: "textarea", help: "Include salary, any fees and how they contacted you." },
    ],
  },
  {
    value: "internship",
    label: "Internship",
    short: "Programme checks",
    blurb: "Unpaid is common. Paying to work is not. We look for the difference.",
    accent: "mint",
    fields: [
      { name: "company", label: "Organisation", placeholder: "Brightwave EdTech", kind: "text", required: true },
      { name: "contact", label: "Contact email", placeholder: "internships@brightwave.io", kind: "text" },
      { name: "details", label: "Offer details", placeholder: "Stipend, duration, any registration or kit fee", kind: "textarea" },
    ],
  },
  {
    value: "training",
    label: "Training",
    short: "Bootcamps and academies",
    blurb: "Guaranteed-placement claims and deposit demands get flagged fast.",
    accent: "plasma",
    fields: [
      { name: "provider", label: "Training provider", placeholder: "Quillmark Learning", kind: "text", required: true },
      { name: "domain", label: "Website", placeholder: "quillmark.academy", kind: "text" },
      { name: "details", label: "What they promised", placeholder: "Fees, placement guarantees, refund terms", kind: "textarea" },
    ],
  },
  {
    value: "course",
    label: "Certificate",
    short: "Course and credential",
    blurb: "Confirm an issuer is real and the credential can be checked publicly.",
    accent: "ember",
    fields: [
      { name: "course", label: "Course or certificate", placeholder: "Cloud Practitioner Foundations", kind: "text", required: true },
      { name: "issuer", label: "Issuing organisation", placeholder: "Who issues it", kind: "text" },
      { name: "domain", label: "Verification link", placeholder: "Link where the certificate can be checked", kind: "text" },
    ],
  },
  {
    value: "scholarship",
    label: "Scholarship",
    short: "Grant and award fraud",
    blurb: "Real scholarships do not charge an application or release fee.",
    accent: "mint",
    fields: [
      { name: "scholarship", label: "Scholarship name", placeholder: "Global Merit Award", kind: "text", required: true },
      { name: "provider", label: "Provider", placeholder: "Foundation or university", kind: "text" },
      { name: "domain", label: "Application link", placeholder: "Where you apply", kind: "text" },
    ],
  },
  {
    value: "email",
    label: "Email",
    short: "Suspicious messages",
    blurb: "Sender domain, credential requests, urgency and payment language.",
    accent: "plasma",
    fields: [
      { name: "sender", label: "Sender address", placeholder: "hr-team@offers-mail.top", kind: "text", required: true },
      { name: "subject", label: "Subject line", placeholder: "Your offer letter is ready", kind: "text" },
      { name: "details", label: "Email body", placeholder: "Paste the message text", kind: "textarea" },
    ],
  },
  {
    value: "website",
    label: "Website",
    short: "Domain investigation",
    blurb: "Lookalike domains, risky TLDs, raw IPs and link shorteners.",
    accent: "ember",
    fields: [
      { name: "url", label: "Website URL", placeholder: "https://example-careers.site/apply", kind: "text", required: true },
      { name: "claims", label: "Who it claims to be", placeholder: "The organisation the site says it represents", kind: "text" },
    ],
  },
  {
    value: "message",
    label: "Message",
    short: "WhatsApp, SMS, DMs",
    blurb: "Paste any chat message. We score the language and the links.",
    accent: "mint",
    fields: [
      { name: "message", label: "Message text", placeholder: "Paste the message you received", kind: "textarea", required: true },
      { name: "contact", label: "Sender", placeholder: "Number, handle or email", kind: "text" },
    ],
  },
];

export function getCategory(value: string | null | undefined): CategoryDef {
  return CATEGORIES.find((c) => c.value === value) ?? CATEGORIES[0];
}
