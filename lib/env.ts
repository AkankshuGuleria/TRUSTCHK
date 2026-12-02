/**
 * Runtime feature detection. The app runs in two modes:
 *  - connected: MONGODB_URI is set -> data is read from / written to MongoDB
 *  - sample:    no database -> curated sample data is shown (clearly labelled)
 *               and writes are validated but not stored.
 */
const PLACEHOLDER = /<|>|your-|example\.com|changeme/i;

function real(value: string | undefined): value is string {
  return !!value && value.trim().length > 0 && !PLACEHOLDER.test(value);
}

export function isDbConfigured(): boolean {
  const uri = process.env.MONGODB_URI;
  return real(uri) && /^mongodb(\+srv)?:\/\//.test(uri);
}

export function isLlmConfigured(): boolean {
  return real(process.env.LLM_API_KEY) && real(process.env.LLM_PROVIDER);
}

export function isGoogleLoginConfigured(): boolean {
  return isDbConfigured() && real(process.env.GOOGLE_CLIENT_ID) && real(process.env.GOOGLE_CLIENT_SECRET);
}

export function dbName(): string {
  return process.env.MONGODB_DB_NAME?.trim() || "trustcheck";
}

export function int(value: string | undefined, fallback: number): number {
  const n = Number.parseInt(value ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}
