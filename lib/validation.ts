import { z } from "zod";
import { CATEGORIES } from "@/lib/data/categories";
import { SCAM_TYPES } from "@/lib/data/sample";

const categoryValues = CATEGORIES.map((c) => c.value) as [string, ...string[]];
const scamTypeValues = SCAM_TYPES.map((t) => t.value) as [string, ...string[]];

/** Strip control characters (except newline / tab) from free text. */
const clean = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
const text = (max: number) => z.string().max(max).transform(clean);
const optionalText = (max: number) => z.string().max(max).transform(clean).optional().default("");

export const verificationSchema = z.strictObject({
  category: z.enum(categoryValues),
  fields: z
    .record(z.string().regex(/^[a-z]{2,20}$/), z.string().max(4000).transform(clean))
    .refine((f) => Object.keys(f).length <= 6, "Too many fields")
    .refine((f) => Object.values(f).some((v) => v.length > 0), "Enter at least one detail to check"),
});

export const reportSchema = z.strictObject({
  scamType: z.enum(scamTypeValues),
  title: text(160).pipe(z.string().min(6, "Give the report a short title (6+ characters)")),
  description: text(5000).pipe(z.string().min(30, "Describe what happened (30+ characters)")),
  organisation: optionalText(160),
  domain: optionalText(200),
  evidenceUrl: z.union([z.literal(""), z.url().max(2000).refine(v => /^https?:\/\//i.test(v), "Use an http or https link")]).optional().default(""),
  contact: optionalText(200),
  paymentDemand: optionalText(200),
  incidentDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date")
    .refine((d) => new Date(d).getTime() <= Date.now() + 86_400_000, "Date cannot be in the future")
    .optional()
    .or(z.literal("")),
  anonymous: z.boolean().default(true),
  reporterEmail: z.email("Enter a valid email").max(254).optional().or(z.literal("")),
  consent: z.literal(true, { error: "Please confirm the report is accurate" }),
});

export const registerSchema = z.strictObject({
  name: text(80).pipe(z.string().min(2, "Enter your name")),
  email: z.email("Enter a valid email").max(254).transform((e) => e.toLowerCase().trim()),
  password: z
    .string()
    .min(10, "Use at least 10 characters")
    .max(128, "Use at most 128 characters")
    .regex(/[a-zA-Z]/, "Include at least one letter")
    .regex(/\d/, "Include at least one number"),
});

export const loginSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(128),
});

export const chatSchema = z.strictObject({
  message: text(2000).pipe(z.string().min(1, "Type a message")),
  history: z
    .array(z.strictObject({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) }))
    .max(12)
    .default([]),
});

export const moderationSchema = z.strictObject({
  status: z.enum(["approved", "rejected"]),
  note: optionalText(1000),
});
