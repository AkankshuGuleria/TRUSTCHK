# TrustCheck product and design dossier

## Visual direction update · 27 November 2026

The active redesign uses deep navy, cobalt light and warm orange. Terminal details appear as evidence windows and document excerpts. A locally rendered, five-second, 60 fps Remotion film provides the Home background, with a still poster and reduced-motion fallback. The current Home implementation replaces the earlier section plan below. Its acceptance row remains open until the rendered page is inspected at mobile and desktop sizes and all service journeys are checked. The Verify, Community, Assistant and account flows still follow the numbered requirements and remain open.

**Build brief · 27 November 2026**  
TrustCheck serves someone deciding whether to reply, pay, apply, or share information. A student with a scholarship email should be able to choose Scholarship from Home, sign in, run a private check, understand which claims could be checked, and ask the community a separate question in their own words.

## 1. The four destinations

| Destination | First thing the visitor sees | Main action | Access |
|---|---|---|---|
| Home · / | A short invitation to check something they received, beside one annotated example | Open Verify | Public |
| Verify · /verify | “What would you like to check?” with all nine services | Submit one private check and inspect evidence | Public service chooser; sign-in before entering sensitive material or running a check |
| Community · /community | Member discussion feed, topic filters and New post | Post, upvote, comment or reply | Sign-in for reading and participation, including direct thread links |
| Assistant · /assistant | A question field and example prompts | Ask for an explanation or open Verify | Proposed default: public for general guidance; personal result context requires sign-in and ownership |

The logo leads Home. The final primary menu contains Verify, Community and Assistant in that order. Keep the current navbar styling, mobile menu, account action and Run a check button. Overview has been removed from the menu; its old address already redirects Home. Move guides, directory entries and scam records into contextual links from evidence or Assistant answers. Keep existing article and record permalinks working. Dashboard, moderation and legal pages remain supporting destinations.

## 2. Home composition

Keep the overview’s dark stage, Geist type and teal accents. Open with **“Check before you trust.”** Follow with “Review the warning signs in a message, offer or website before you respond.” The primary button reads **Run a check**. Beside it, show one clearly labelled example: an excerpt from a fictional offer letter asking for an equipment deposit. Underline the request and explain why paying before onboarding deserves a second look. On phones the example follows the button.

Below the hero, group the services under **Messages and links**, **Jobs and organisations**, and **Education and awards**. Each service name links directly to its selected form in Verify. End with a short invitation to discuss an experience in Community. Remove the simulated inline scanner, live-looking sample counts, repeating ticker and inactive early-access form. The example teaches visitors how to read a finding; the chooser gets them to their own check.

## 3. Verify interaction and evidence

Use the existing category registry for names, field definitions, selection and server validation. Every scan action, including buttons on company pages and in Assistant, targets /verify with an optional allowlisted category. Redirect /check and /verify/workspace there, preserving valid category selection. Keep /verify/[id] for authorised result detail. Only the category may travel in a link.

| Group | Service and existing key | Material to check |
|---|---|---|
| Messages and links | Suspicious email · email | Sender, subject and pasted email body |
| | Text or chat message · message | SMS, WhatsApp or DM text and optional sender |
| | Website or link · website | URL and claimed organisation |
| Jobs and organisations | Company · company | Name, domain and optional registration ID |
| | Job offer or offer letter · job | Employer, recruiter contact and pasted letter text |
| | Internship · internship | Organisation, stipend, fees and offer details |
| Education and awards | Scholarship · scholarship | Award, provider, application link and text describing fees or claims; add that text field through validation and analysis |
| | Training programme · training | Provider, placement promise, fees and refund terms |
| | Course or certificate · course | Credential, issuer and verification link |

On desktop use a service list beside the active form. On mobile use a labelled selector above it. Ask only for the selected service’s fields. Start with pasted text for letters and emails. An unknown category opens the chooser. If signed out, selecting a service offers Sign in and Create account and carries the chosen category through either path.

Submit once, announce progress, and preserve editable input after validation errors, timeouts or rate limits. Results lead with observed risk and one next action, followed by the relevant excerpt, source, observation date and limits of the finding. For a scholarship fee, for example, recommend contacting the named provider using its independently listed details. Distinguish an unavailable source from a successful lookup with no match. Show “Insufficient evidence” when warranted. A risk score cannot establish authenticity on its own.

## 4. Community interaction and data

Design for conversation. The feed has New and Top sorting, a topic filter, and compact rows with vote control, title, topic, author handle, time and reply count. The title opens a permanent thread. Newest sorts by publication time; Top sorts by net votes then publication time. Keep controls and metadata readable on narrow screens. A first member sees an invitation to ask a question; a filtered empty feed offers Clear filter.

New post asks for title, topic and body. Use Question, Experience and Warning as post types. Preview reminds authors to remove names, phone numbers and personal documents. Pending posts remain visible to the author with a moderation status. Approved posts enter the feed. The thread shows the original text, followed by comments and one level of replies. Provide reply, report and moderation controls in context. A failed submission keeps the draft available for retry.

Build discussion posts alongside existing moderated scam reports. Reference a report by ID when a post discusses it. Preserve historical comment and vote targets during migration using an explicit target type and ID. Use a unique member/target vote constraint and an idempotent set/remove operation. Repeated requests must produce one vote. Retain stored legacy negative votes in historical totals. Count only published comments and replies. Sample posts belong in labelled demonstrations; production uses persisted member content.

## 5. Account, privacy and Assistant

Reuse NextAuth credentials and the existing registration and login forms. Enforce access in server page loaders and API handlers. Require a session before verification research begins. Check result ownership on every read, including direct links; handle older ownerless results as restricted records. Protect Community feeds, threads, posting, voting and comments. Keep public reference articles separate from member discussion data. On expired sessions, offer sign-in with a validated same-origin return path. Keep raw pasted material out of URLs, analytics and public discussions.

Assistant opens with prompts such as “Why is an upfront fee a warning sign?” Show the conversation in a readable column with input anchored below it. Explain terms, suggest questions to ask and link to relevant guidance. If asked to check an item, offer the matching Verify link. To discuss a private result, ask the member to select it and check ownership server-side. Show a retry action after a failed response and preserve the question.

## 6. Shared presentation and loading

Use the existing dark ink background, teal primary action, neutral reading surfaces and Geist Mono for source domains and metadata. Reserve amber and red for findings and pair each with an icon and text. Use one main heading per page, visible keyboard focus, labelled controls, inline validation and a readable discussion column of about 70 characters. Keep votes, replies and menus operable by touch and keyboard.

During a pending route transition, keep the navigation available and show a compact animated TrustCheck mark in the content area with a screen-reader loading message. Cached navigation should resolve immediately. Verification and posting use local progress states so the member retains context. Reduced motion uses a static mark with the same status text. Restore useful focus when a form fails or a result arrives.

## 7. Starting point in this repository

The app already has a Home-to-Overview consolidation, a category-driven Verify form, an analysis engine, report discussions, a vote model and an Assistant. The Home quick check still simulates a result. The Check and Workspace routes expose other scan interfaces. The verification POST currently performs analysis before looking up an optional session. Middleware covers Dashboard and Admin. Community currently combines sample posts and reports. These are integration starting points; the new flows require their own acceptance evidence.

## 8. Serial implementation and acceptance ledger

Work top to bottom. **Open** includes features with existing code awaiting integration or verification. For each row record the changed files or revision, test commands and results, browser scenario where relevant, date and reviewer. Mark **Complete** only after the implementation and its acceptance checks pass. Reopen a row when a regression appears. The Overview menu edit is included in the first row, whose wider navigation checks are still open.

| Order | Feature | Acceptance evidence required | Status |
|---|---|---|---|
| 01 | Navigation and legacy routes | Desktop and mobile show three primary links; logo returns Home; Overview bookmarks resolve; all scan links including legacy routes open Verify with the expected category. | Open |
| 02 | Mandatory login and return | Exercise sign-in, registration, expiry and sign-out. Anonymous API calls perform no check or community read/write; a member returns to the original category or thread. External callback destinations are rejected. | Open |
| 03 | Home | At mobile and desktop widths trace the main action and each service link. One illustrative finding, no inline submission, no unsupported metrics. | Open |
| 04 | Unified Verify input | For each of nine categories submit a representative valid input and an invalid one. Check scholarship fee text reaches the engine, errors identify the field and double-clicking submits once. | Open |
| 05 | Evidence and private results | Exercise warning, low-signal, unavailable-source and retry cases. Refresh a saved result. A second member and a signed-out visitor cannot retrieve it. | Open |
| 06 | Member posts and feed | Create a question and experience with different accounts; approve one, reload, filter and sort. Only published content appears to other members. Exercise empty and unavailable states. | Open |
| 07 | Upvotes | Two members vote concurrently; retry one request, undo one vote and reload. Totals and each member’s selected state agree. | Open |
| 08 | Comments, replies and moderation | Reply across two accounts, flag a reply, moderate it and verify visibility and counts after reload. Check an existing report thread retains its history. | Open |
| 09 | Assistant | Ask for guidance, request an offer scan, open its Verify form, then simulate an unavailable response. Confirm another member’s private result cannot enter the conversation. | Open |
| 10 | Loading, responsive layout and accessibility | Inspect slow and cached transitions, keyboard navigation, reduced motion, screen-reader status, long post titles and 320px layouts. Confirm controls stay reachable. | Open |
| 11 | Release rehearsal | Run typecheck, lint, existing and new regression suites, then production build. Run the student journey above with two test accounts and a disposable database, including direct links and session expiry. Record failures and retest fixes before sign-off. | Open |

**Release evidence entry:** feature number · revision/files · environment · automated results · observed user journey · outstanding defects · reviewer/date. Passing checks establish what was exercised in that revision. Keep unresolved failures visible in the corresponding row.

## Implementation evidence · 27 November 2026

Home now uses a locally rendered five-second Remotion video at 60 fps, a compressed still poster, an animated 3D example panel, service links, scroll reveals and a route loading screen. The hero composition source is in `media/`; `npm run render:hero` regenerates the MP4. The animation is decorative, while the warning excerpt and action remain readable without it.

Automated results after the redesign: `npm run build` passed; `npm run typecheck` passed; `npm test` passed with 46 tests. The production Home route returned HTTP 200 and included the hero, Verify categories, video reference and Community link. The browser visual review timed out, so layout and interaction checks at mobile and desktop widths remain open. Verification login, community posting and voting, and the assistant ownership flow remain unimplemented against this dossier. No ledger row is marked Complete.

## Motion verification · 30 November 2026

The entry loader now mounts in the root layout and receives client-side route-start events. Browser checks on the production build covered initial entry, navigation to Verify with an artificially delayed route response, desktop pointer tilt, and the offer-letter scroll transformation. Viewports tested were 1280, 390, and 320 pixels wide, including reduced motion at 320 pixels. The build and 46 automated tests passed. These results cover the homepage motion work and the tested navigation path.
