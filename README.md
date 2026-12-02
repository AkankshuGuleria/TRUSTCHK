# TrustCheck

Explainable scam checks for companies, job offers, internships, certificates, emails, websites and messages.
Next.js 15, React 19, Tailwind, Motion, React Three Fiber, MongoDB (optional), NextAuth.

## Run
```
npm install
cp .env.example .env.local   # fill NEXTAUTH_SECRET
npm run dev
```
`npm run check` runs typecheck, lint, unit tests and the production build.

## Modes
- **Sample mode** (no `MONGODB_URI`): fictional sample data, clearly labelled. Checks and the assistant work; accounts are disabled and reports are validated but not stored.
- **Connected mode**: set `MONGODB_URI`. Accounts, saved checks, the user dashboard and the moderation queue become active. To make someone a moderator, set `role: "moderator"` (or `"admin"`) on their user document.

## Security
- Patched dependencies (`npm audit`: 0 vulnerabilities), strict CSP and security headers.
- All APIs: same-origin check, JSON-only, body size limits, rate limits, strict zod schemas (unknown keys rejected).
- Reports are always `pending` until a moderator approves them. Public endpoints never return reporter identity or unapproved reports.
- Passwords are hashed with bcrypt (12 rounds); login is rate limited per account and IP, with constant-time responses.
- No HTML from the database is ever rendered. Raw pasted text is not stored. The assistant is stateless.
- The rate limiter is in-memory: for multi-instance production, back it with Redis (Upstash or Vercel KV).

## Deploy (Vercel)
Set `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `NEXT_PUBLIC_APP_URL` and optionally `MONGODB_URI` / `LLM_*`. Never commit `.env*` files (already gitignored).

For Google login, connect MongoDB and set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` from a Google Cloud OAuth client of type **Web application**. Set `NEXTAUTH_URL` to the origin you open in the browser. Register that exact origin followed by `/api/auth/callback/google` as an authorized redirect URI in Google Cloud, then restart the app. For the local preview on port 3021, use `http://127.0.0.1:3021/api/auth/callback/google`.

## Public evidence research
Set `BRAVE_SEARCH_API_KEY` on the server to enable four bounded public searches: company website, independent web, Reddit and LinkedIn. Restart after changing environment variables. Provider reference: https://api-dashboard.search.brave.com/api-reference/web/search/get

The engine returns deduplicated, relevant search excerpts with URLs, retrieval timestamps, source categories and per-source availability. These are indexed public results, not a crawl of all posts or access to private LinkedIn/Reddit content. Search excerpts do not establish a legal identity or prove fraud; they do not silently change risk scores. Registry and WHOIS checks remain explicitly unavailable. No key means pattern-only analysis, clearly labelled. Company names and hostnames are sent to the provider, never pasted messages or URL paths. Each request performs up to four provider calls; configure provider quotas accordingly.

## Community discussions
With MongoDB connected, approved reports have permanent `/community/[id]` discussion pages. Signed-in members can vote on usefulness and submit comments; comments appear only after staff approval in `/admin`. The `(report, user)` unique index prevents duplicate votes. For production deployments with automatic indexes disabled, create the `CommunityVote` compound unique index `{report: 1, user: 1}` before enabling voting. Sample posts never enter verification context.

## Validation
`npm.cmd run test` on Windows runs engine, research, input and security tests. `npm.cmd run build` also checks TypeScript and ESLint. Public research tests use mocked provider responses; a configured key is required for a live integration test.
