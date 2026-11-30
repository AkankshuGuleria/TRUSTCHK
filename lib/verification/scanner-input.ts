export type ScannerMode = "link" | "email-message" | "business";

export type ScannerRequest = {
  category: string;
  fields: Record<string, string>;
};

export type ScannerInputResult =
  | { ok: true; request: ScannerRequest }
  | { ok: false; error: string };

const MAX_INPUT_LENGTH = 4000;
const EMAIL_ADDRESS = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const EMAIL_IN_HEADER =
  /^(?:from|sender|reply-to)\s*:\s*(?:[^<\r\n]*<)?([^\s<>@]+@[^\s<>@]+\.[^\s<>@]+)/im;

function isIpAddress(hostname: string) {
  return /^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname);
}

function parseWebAddress(value: string) {
  if (/\s/.test(value)) return null;
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(candidate);
    if (
      (url.protocol === "http:" || url.protocol === "https:") &&
      (url.hostname.includes(".") || isIpAddress(url.hostname))
    ) {
      return url;
    }
  } catch {
    return null;
  }
  return null;
}

export function buildScannerRequest(mode: ScannerMode, rawValue: string): ScannerInputResult {
  const value = rawValue.trim();
  if (!value) return { ok: false, error: "Add something to check first." };
  if (value.length > MAX_INPUT_LENGTH) {
    return { ok: false, error: "Keep your input under 4,000 characters." };
  }

  if (mode === "link") {
    const url = parseWebAddress(value);
    if (!url) return { ok: false, error: "Enter a full website URL or domain, such as example.com." };
    if (url.username || url.password) {
      return { ok: false, error: "Remove login details from the link before analyzing it." };
    }
    return { ok: true, request: { category: "website", fields: { url: url.toString() } } };
  }

  if (mode === "email-message") {
    if (EMAIL_ADDRESS.test(value)) {
      return { ok: true, request: { category: "email", fields: { sender: value } } };
    }

    const sender = value.match(EMAIL_IN_HEADER)?.[1];
    if (sender) {
      const subject = value.match(/^subject\s*:\s*(.+)$/im)?.[1]?.trim();
      return {
        ok: true,
        request: {
          category: "email",
          fields: {
            sender,
            details: value,
            ...(subject ? { subject } : {}),
          },
        },
      };
    }

    return { ok: true, request: { category: "message", fields: { message: value } } };
  }

  const url = parseWebAddress(value);
  if (url) {
    const domain = url.hostname.toLowerCase().replace(/^www\./, "");
    return {
      ok: true,
      request: {
        category: "company",
        fields: { company: domain, domain: url.origin },
      },
    };
  }

  return { ok: true, request: { category: "company", fields: { company: value } } };
}
