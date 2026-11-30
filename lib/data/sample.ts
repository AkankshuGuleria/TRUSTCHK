/**
 * Sample dataset used when no database is configured.
 * Every organisation below is fictional. Ratings are illustrative and the UI
 * labels this data as sample data wherever it is shown.
 */

export type CompanyStatus = "verified" | "unverified" | "disputed" | "flagged";

export type CompanyRecord = {
  slug: string;
  name: string;
  description: string;
  industry: string;
  officialDomain?: string;
  foundingYear?: number;
  headquarters?: string;
  locations: string[];
  productsServices: string[];
  registrationNumber?: string;
  registrationCountry?: string;
  status: CompanyStatus;
  employeeRating?: number;
  employeeReviewCount: number;
  customerRating?: number;
  customerReviewCount: number;
  sources: { name: string; retrievedAt: string }[];
  updatedAt: string;
};

export type ScamRecord = {
  id: string;
  title: string;
  description: string;
  scamType: string;
  organisation?: string;
  domain?: string;
  paymentDemand?: string;
  createdAt: string;
};

export type GuideRecord = {
  slug: string;
  title: string;
  summary: string;
  category: string;
  readTimeMinutes: number;
  sections: { heading: string; body: string[]; checklist?: string[] }[];
  updatedAt: string;
};

export type CommunityPost = {
  id: string;
  title: string;
  excerpt: string;
  author: string;
  role: string;
  tag: "experience" | "question" | "awareness";
  replies: number;
  createdAt: string;
};

export const SCAM_TYPES: { value: string; label: string }[] = [
  { value: "fake_job", label: "Fake job offer" },
  { value: "fake_internship", label: "Fake internship" },
  { value: "fake_training", label: "Fake training" },
  { value: "fake_certificate", label: "Fake certificate" },
  { value: "fake_scholarship", label: "Fake scholarship" },
  { value: "impersonation", label: "Impersonation" },
  { value: "phishing", label: "Phishing" },
  { value: "payment_scam", label: "Payment scam" },
  { value: "other", label: "Other" },
];

export function scamTypeLabel(value: string): string {
  return SCAM_TYPES.find((t) => t.value === value)?.label ?? "Other";
}

const daysAgo = (d: number) => new Date(Date.UTC(2026, 10, 9) - d * 86_400_000).toISOString();

export const SAMPLE_COMPANIES: CompanyRecord[] = [
  {
    slug: "kestrel-analytics",
    name: "Kestrel Analytics",
    description: "Supply-chain forecasting software for mid-size retailers and distributors.",
    industry: "Software",
    officialDomain: "kestrel-analytics.com",
    foundingYear: 2014,
    headquarters: "Pune, India",
    locations: ["Pune", "Bengaluru", "Rotterdam"],
    productsServices: ["Demand forecasting", "Inventory planning", "Analytics consulting"],
    registrationNumber: "U72900PN2014PTC151203",
    registrationCountry: "India",
    status: "verified",
    employeeRating: 4.1,
    employeeReviewCount: 312,
    customerRating: 4.4,
    customerReviewCount: 87,
    sources: [
      { name: "Company registry extract", retrievedAt: daysAgo(12) },
      { name: "Domain registration record", retrievedAt: daysAgo(12) },
    ],
    updatedAt: daysAgo(12),
  },
  {
    slug: "halcyon-freight-systems",
    name: "Halcyon Freight Systems",
    description: "Freight brokerage and fleet telematics across South and Southeast Asia.",
    industry: "Logistics",
    officialDomain: "halcyonfreight.com",
    foundingYear: 2009,
    headquarters: "Chennai, India",
    locations: ["Chennai", "Singapore", "Kuala Lumpur"],
    productsServices: ["Freight brokerage", "Fleet telematics", "Warehousing"],
    registrationNumber: "U63090TN2009PTC072118",
    registrationCountry: "India",
    status: "verified",
    employeeRating: 3.7,
    employeeReviewCount: 1204,
    customerRating: 3.9,
    customerReviewCount: 233,
    sources: [{ name: "Company registry extract", retrievedAt: daysAgo(30) }],
    updatedAt: daysAgo(30),
  },
  {
    slug: "brightwave-edtech",
    name: "Brightwave EdTech",
    description: "Live coding cohorts for school students, with a paid mentorship tier.",
    industry: "Education",
    officialDomain: "brightwave.io",
    foundingYear: 2019,
    headquarters: "Hyderabad, India",
    locations: ["Hyderabad", "Remote"],
    productsServices: ["Coding cohorts", "Mentorship", "Internship programme"],
    registrationCountry: "India",
    status: "disputed",
    employeeRating: 3.2,
    employeeReviewCount: 96,
    customerRating: 2.8,
    customerReviewCount: 141,
    sources: [{ name: "Community reports", retrievedAt: daysAgo(4) }],
    updatedAt: daysAgo(4),
  },
  {
    slug: "quillmark-learning",
    name: "Quillmark Learning",
    description: "Data-analytics bootcamp advertising placement support for graduates.",
    industry: "Training",
    officialDomain: "quillmark.academy",
    foundingYear: 2022,
    headquarters: "Noida, India",
    locations: ["Noida"],
    productsServices: ["Bootcamps", "Placement assistance"],
    status: "unverified",
    employeeReviewCount: 0,
    customerRating: 2.1,
    customerReviewCount: 38,
    sources: [{ name: "Domain registration record", retrievedAt: daysAgo(9) }],
    updatedAt: daysAgo(9),
  },
  {
    slug: "saffron-grid-energy",
    name: "Saffron Grid Energy",
    description: "Rooftop solar installation and maintenance for housing societies.",
    industry: "Energy",
    officialDomain: "saffrongrid.in",
    foundingYear: 2016,
    headquarters: "Ahmedabad, India",
    locations: ["Ahmedabad", "Surat", "Vadodara"],
    productsServices: ["Rooftop solar", "Maintenance contracts"],
    registrationNumber: "U40106GJ2016PTC091877",
    registrationCountry: "India",
    status: "verified",
    employeeRating: 4.0,
    employeeReviewCount: 148,
    customerRating: 4.2,
    customerReviewCount: 402,
    sources: [{ name: "Company registry extract", retrievedAt: daysAgo(21) }],
    updatedAt: daysAgo(21),
  },
  {
    slug: "tidewater-health-network",
    name: "Tidewater Health Network",
    description: "Clinic chain and telehealth service with in-house pharmacy delivery.",
    industry: "Healthcare",
    officialDomain: "tidewaterhealth.org",
    foundingYear: 2011,
    headquarters: "Kochi, India",
    locations: ["Kochi", "Thiruvananthapuram", "Mangaluru"],
    productsServices: ["Clinics", "Telehealth", "Pharmacy delivery"],
    registrationCountry: "India",
    status: "verified",
    employeeRating: 3.9,
    employeeReviewCount: 655,
    customerRating: 4.0,
    customerReviewCount: 1290,
    sources: [{ name: "Company registry extract", retrievedAt: daysAgo(45) }],
    updatedAt: daysAgo(45),
  },
  {
    slug: "quickhire-remote-solutions",
    name: "QuickHire Remote Solutions",
    description: "Advertises work-from-home data entry roles. Multiple fee-demand reports on file.",
    industry: "Recruitment",
    officialDomain: "quickhire-remote.online",
    headquarters: "Not disclosed",
    locations: [],
    productsServices: ["Data entry roles"],
    status: "flagged",
    employeeReviewCount: 0,
    customerReviewCount: 0,
    sources: [{ name: "Community reports", retrievedAt: daysAgo(2) }],
    updatedAt: daysAgo(2),
  },
  {
    slug: "orchard-and-pike-talent",
    name: "Orchard & Pike Talent",
    description: "Executive search and campus hiring partner for manufacturing firms.",
    industry: "Recruitment",
    officialDomain: "orchardpike.co",
    foundingYear: 2012,
    headquarters: "Mumbai, India",
    locations: ["Mumbai", "Pune"],
    productsServices: ["Executive search", "Campus hiring"],
    registrationCountry: "India",
    status: "verified",
    employeeRating: 4.3,
    employeeReviewCount: 74,
    customerRating: 4.1,
    customerReviewCount: 52,
    sources: [{ name: "Company registry extract", retrievedAt: daysAgo(18) }],
    updatedAt: daysAgo(18),
  },
];

export const SAMPLE_SCAMS: ScamRecord[] = [
  {
    id: "rpt-7f21",
    title: "Data-entry role asked for a refundable registration fee",
    description:
      "Offer arrived on WhatsApp within an hour of applying. They asked for a refundable registration fee of 2,500 before an interview. No contract and no registered address.",
    scamType: "fake_job",
    organisation: "QuickHire Remote Solutions",
    domain: "quickhire-remote.online",
    paymentDemand: "2,500 INR",
    createdAt: daysAgo(1),
  },
  {
    id: "rpt-6c02",
    title: "Scholarship 'release fee' after award email",
    description:
      "Email congratulated me on a merit award I never applied for, then asked for a release processing fee. The domain was registered eight days earlier.",
    scamType: "fake_scholarship",
    organisation: "Global Merit Award Trust",
    domain: "globalmerit-awards.top",
    paymentDemand: "150 USD",
    createdAt: daysAgo(3),
  },
  {
    id: "rpt-5b9e",
    title: "Recruiter impersonating a large IT services firm",
    description:
      "Offer letter used the firm's logo but came from a free email address. They asked for Aadhaar, PAN and a laptop security deposit.",
    scamType: "impersonation",
    organisation: "Unknown (impersonating an IT services firm)",
    domain: "careers-infosys-hr.xyz",
    paymentDemand: "8,000 INR",
    createdAt: daysAgo(5),
  },
  {
    id: "rpt-4a17",
    title: "Bootcamp promised 100% placement, refused refund",
    description:
      "Guaranteed placement within 60 days was in the brochure. After paying, the refund policy changed and support stopped replying.",
    scamType: "fake_training",
    organisation: "Quillmark Learning",
    domain: "quillmark.academy",
    paymentDemand: "65,000 INR",
    createdAt: daysAgo(8),
  },
  {
    id: "rpt-3d80",
    title: "OTP request posing as payroll verification",
    description:
      "SMS said my first salary was on hold until I shared the OTP sent to my phone. The link used a URL shortener.",
    scamType: "phishing",
    domain: "bit.ly",
    createdAt: daysAgo(11),
  },
  {
    id: "rpt-2e44",
    title: "Internship 'kit fee' for a design programme",
    description:
      "Selected for a remote design internship, then told to buy a starter kit from their store before onboarding.",
    scamType: "fake_internship",
    organisation: "Pixelbloom Studio",
    domain: "pixelbloom-studio.site",
    paymentDemand: "1,999 INR",
    createdAt: daysAgo(14),
  },
  {
    id: "rpt-1f63",
    title: "Certificate verification page did not exist",
    description:
      "The certificate link pointed to a page that only showed a generic success message for any ID typed in.",
    scamType: "fake_certificate",
    organisation: "CertNova Global",
    domain: "certnova-global.click",
    createdAt: daysAgo(20),
  },
];

export const SAMPLE_GUIDES: GuideRecord[] = [
  {
    slug: "spot-a-fake-internship",
    title: "How to spot a fake internship",
    summary: "Unpaid is legal in many places. Paying to work never is. Seven checks before you accept.",
    category: "Internships",
    readTimeMinutes: 6,
    updatedAt: daysAgo(10),
    sections: [
      {
        heading: "Start with money",
        body: [
          "A legitimate internship may be unpaid, but it will not ask you to pay. Registration fees, kit fees, refundable deposits and training charges are the most common signal of a scam.",
          "If money is mentioned before you have signed anything, stop and verify.",
        ],
      },
      {
        heading: "Check the sender, not the logo",
        body: [
          "Logos are easy to copy. Email domains are harder. Compare the sender domain with the organisation's official website, and watch for extra words like careers-, hr- or -jobs added to a real name.",
        ],
        checklist: [
          "Sender domain matches the official website",
          "Offer letter names a real person you can find",
          "Interview happened over a call or in person",
          "No request for ID documents before an offer",
        ],
      },
      {
        heading: "Verify independently",
        body: [
          "Find the organisation's contact details yourself, not from the message, and ask whether the programme exists. Search the TrustCheck scam database for the organisation and domain.",
        ],
      },
    ],
  },
  {
    slug: "verify-a-job-offer-email",
    title: "Verify a job offer email in five minutes",
    summary: "A short routine for checking sender domains, links and payment requests before you reply.",
    category: "Jobs",
    readTimeMinutes: 5,
    updatedAt: daysAgo(16),
    sections: [
      {
        heading: "Read the address, not the name",
        body: [
          "Display names can say anything. Open the full sender address. Free email providers for a company offer are a strong warning sign.",
        ],
      },
      {
        heading: "Hover before you click",
        body: [
          "Link shorteners, raw IP addresses and unusual domain endings such as .top, .xyz or .click deserve extra caution.",
        ],
        checklist: ["No shortened links", "HTTPS on the real domain", "No attachment you were not expecting"],
      },
      {
        heading: "Never share codes",
        body: ["No employer needs your OTP, bank password or card CVV to process an offer."],
      },
    ],
  },
  {
    slug: "scholarship-fraud-patterns",
    title: "Scholarship fraud patterns",
    summary: "Award emails for scholarships you never applied to, and the release fee that follows.",
    category: "Scholarships",
    readTimeMinutes: 4,
    updatedAt: daysAgo(22),
    sections: [
      {
        heading: "The release-fee pattern",
        body: [
          "You are told you have won. Then a small processing or release fee is needed to transfer the award. Real scholarships do not work this way.",
        ],
      },
      {
        heading: "Domain age matters",
        body: ["Fraudulent award sites are often registered days before the emails go out. Treat brand-new domains with suspicion."],
      },
    ],
  },
  {
    slug: "certificate-legitimacy",
    title: "Is this certificate worth paying for?",
    summary: "A real issuer is not enough. Check whether the credential can be verified publicly.",
    category: "Certificates",
    readTimeMinutes: 5,
    updatedAt: daysAgo(30),
    sections: [
      {
        heading: "Look for a public verification page",
        body: [
          "A useful certificate can be checked by an employer on the issuer's own domain, with a unique ID that returns your name and the date issued.",
        ],
      },
      {
        heading: "Test the checker",
        body: ["Type an obviously fake ID. If the page still says verified, the checker is decorative."],
      },
    ],
  },
  {
    slug: "phishing-in-chat-apps",
    title: "Phishing in WhatsApp and Telegram",
    summary: "Urgency, OTP requests and shortened links: how chat-app phishing works.",
    category: "Phishing",
    readTimeMinutes: 4,
    updatedAt: daysAgo(6),
    sections: [
      {
        heading: "Urgency is the tool",
        body: ["Messages that demand action within hours are designed to stop you from checking."],
        checklist: ["Pause before replying", "Call the organisation on a number you found yourself", "Never forward an OTP"],
      },
    ],
  },
];

export const SAMPLE_POSTS: CommunityPost[] = [
  {
    id: "p1",
    title: "They wanted 2,500 to 'reserve' my data-entry seat",
    excerpt: "Got the offer on WhatsApp within an hour. TrustCheck flagged the domain as brand new and the fee language as high risk.",
    author: "Meera Raghunathan",
    role: "Final-year B.Com student",
    tag: "experience",
    replies: 24,
    createdAt: daysAgo(1),
  },
  {
    id: "p2",
    title: "Is an unpaid internship with a certificate at the end normal?",
    excerpt: "No fees involved, but the company has no reviews anywhere. What else should I check before I accept?",
    author: "Arjun Kesavan",
    role: "Second-year engineering student",
    tag: "question",
    replies: 11,
    createdAt: daysAgo(2),
  },
  {
    id: "p3",
    title: "Recruiter used a real company's logo on a Gmail address",
    excerpt: "The offer letter looked perfect. The sender address did not. Reported it so others see the pattern.",
    author: "Farah Siddiqui",
    role: "MBA graduate",
    tag: "experience",
    replies: 37,
    createdAt: daysAgo(4),
  },
  {
    id: "p4",
    title: "Checklist I now use before any bootcamp payment",
    excerpt: "Refund policy in writing, a verifiable alumni list, and no 100% placement promises. Sharing my notes.",
    author: "Devika Pillai",
    role: "Career switcher, analytics",
    tag: "awareness",
    replies: 19,
    createdAt: daysAgo(6),
  },
  {
    id: "p5",
    title: "Scholarship email asked for a 150 USD release fee",
    excerpt: "Never applied for it. Domain registered last week. Posting so nobody else pays.",
    author: "Tanvir Hossain",
    role: "Prospective master's student",
    tag: "experience",
    replies: 15,
    createdAt: daysAgo(9),
  },
];
