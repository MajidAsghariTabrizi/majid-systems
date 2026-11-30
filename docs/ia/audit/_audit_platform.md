# TASK C — Platform audit: engagement, analytics, Mind, simulator, tests, i18n

| Field | Value |
|---|---|
| Repository | `D:\PycharmProjects\github-work\majid-systems` |
| Branch | `refactor/ia-content-system-20261129` (HEAD `690478f`, "docs: release record 2026-11-29") |
| Tree state | **Not clean** — 1 modified (`.gitignore`, adds `captures-ia/`) + 53 untracked (7 × `.data-tmp-*.json`, `docs/ia/`, ~45 scratch scripts under `scripts/`). The brief said "clean tree"; corrected here. |
| Method | Read-only: `grep`/`glob`/`read` + read-only `git` queries. No builds, servers, tests, network or git mutations. |
| Production state (https://quantiviq.xyz) | **UNKNOWN** — not probed. All findings are from source on this branch. |
| Audit date | 2026-11-30 (session clock) |

Badge legend: **Observed** = read in source with file:line · **Inferred** = derived from source, not directly executed · **Unknown** = could not be verified.

---

## 0. Headline findings

| # | Severity | Finding | Evidence |
|---|---|---|---|
| 1 | High (hygiene) | 7 untracked **and un-ignored** Umami/nginx exports with visitor attributes (city, region, device, sessionId, 3.3 MB nginx log) sit in the repo root; one `git add -A` commits them. | `git ls-files --others --exclude-standard`; §5.4 |
| 2 | High (analytics) | Tracker is mounted only in the `[locale]` and `(exec)` layouts — every `(shared)` route (`/journey`, `/profile`, `/work`, `/notes`, `/resume`, `/admin/requests`) has **no pageview or event tracking**. | `src/app/[locale]/layout.tsx:129`, `src/app/(exec)/layout.tsx:21`, `src/app/(shared)/layout.tsx:1-60` |
| 3 | High (journey gaps) | 7 of the 12 requested journey signals are missing or unmeasurable: finder *start* fires on the same click as *complete*; recommendation clicks from the finder are bare `<Link>`s; simulator *complete*, domain/category filter, leadership `mailto:` intent are untracked. | §2.3 |
| 4 | Medium (engagement) | The general contact form has **no idempotency key and no `source`**; the finder's `/contact?intent=other&src=finder` attribution is silently dropped because `LeadForm` reads only `intent`. | `src/components/LeadForm.tsx:34,68-73` vs `src/components/solutions/SolutionFinder.tsx:149` |
| 5 | Medium (simulator) | Two scenario pickers for the same selection (wrapper chips + engine `commandBar`), kept in sync by effects; the wrapper's Approve/Reject/Evidence **gate is cosmetic** — the animation always shows "AUTHORITY GRANTED". | `src/components/explore/ExploreExperience.tsx:201-214`, `src/components/OrgSimulator.tsx:1668-1680`, `src/lib/sim/timeline.ts:202-203` |

---

## 1. Engagement

### 1.1 Forms and submission paths

Every `<form>`, `fetch(`, `mailto:` and dialog in `src/` was enumerated (grep, 2026-11-30). There is **no modal lead-capture form**; the only overlay forms are the Mind chat panel and the simulator dialog (not a form).

| # | Surface | Component / page | Destination | Lead? | Idempotency key | `source` | Events |
|---|---|---|---|---|---|---|---|
| 1 | Contact page `/{locale}/contact` | `src/components/LeadForm.tsx:130` (mounted at `src/app/[locale]/contact/page.tsx:50`) | `POST /api/lead` (`:82`) | Yes | **No** | **No** | `diagnostic_request` or `contact_submit_success` (`:99-100`); **no failure event** |
| 2 | Solution request `/{locale}/solutions/[slug]/request` | `src/components/solutions/SolutionRequestForm.tsx:195` (page `src/app/[locale]/solutions/[slug]/request/page.tsx:52`) | `POST /api/lead` (`:122`) | Yes | `crypto.randomUUID()` per mount (`:81`) | `?src=` else `'solutions'` (`:129`) | `solution_request_start/success/failure` (`:120,148,153,169,174,177`) |
| 3 | Mind floating panel (every `[locale]` page except `/mind`) | `src/components/mind/QuantiviqMindPanel.tsx:194` | `POST /api/public-mind/chat` (`useMindChat.ts:294`) | No | n/a | n/a | `mind_session_start/complete` |
| 4 | Mind full page `/{locale}/mind` | `src/components/mind/MindFullPage.tsx:200` | same | No | n/a | n/a | same + `source_open` |
| 5 | Executive dialogue `/meet-majid` (unlisted) | `src/components/exec/ExecutiveDialogue.tsx` (uses `useMindChat`) | same, `persona: 'executive'` | No | n/a | n/a | `meet_majid_view`, `source_open` |
| 6 | Admin token unlock `/admin/requests` | `src/app/(shared)/admin/requests/page.tsx:68` | `GET/PATCH /api/admin/requests` (`:35,51`) | No (operator) | n/a | n/a | none |
| 7 | Journey "Ask the system" | `src/components/journey/JourneyExperience.tsx:240` | **none** — deterministic curated answers ("no language model", `:232`) | No | n/a | n/a | none |
| 8 | Leadership hiring contact | `src/app/[locale]/leadership/page.tsx:201-207` | `mailto:majid@quantiviq.xyz` + external LinkedIn + link to `/services` | **Not captured** | n/a | n/a | **none** (regex at `AnalyticsScript.tsx:27` only matches `/contact` routes) |
| 9 | Contact page direct channels | `src/app/[locale]/contact/page.tsx:55-59` | `mailto:` + LinkedIn + GitHub | Not captured | n/a | n/a | none |
| 10 | Mind → contact hand-off | `MindFullPage.tsx:156`, `QuantiviqMindPanel.tsx:174` | `/{locale}/contact?intent=hiring` | via form 1 | – | – | `contact_click` (delegated) |

### 1.2 API routes (`src/app/api/**`)

| Route | File | Methods | Auth | Purpose | Notes |
|---|---|---|---|---|---|
| `/api/lead` | `src/app/api/lead/route.ts` (182 lines) | `GET` (`:19`), `POST` (`:66`) | none (origin check only) | `GET` = health probe `{storage, notify, outboxPending}`; `POST` = accept a lead | `GET` is **public** and discloses notify channel + queue depth (§1.6) |
| `/api/admin/requests` | `src/app/api/admin/requests/route.ts` (77) | `GET` (`:27`), `PATCH` (`:62`) | `x-admin-token` = `QV_ADMIN_TOKEN` (≥16 chars, `timingSafeEqual`, unconfigured = closed) (`:16-23`) | List leads with PII; patch pipeline status | "INTERIM AUTH" until Google OAuth exists (`:11-14`) |
| `/api/public-mind/chat` | `src/app/api/public-mind/chat/route.ts` (94) | `POST` (`:13`) | none | Validate + proxy to `MIND_UPSTREAM/chat`, SSE passthrough | See §3.1 |
| `/api/lab/status` | `src/app/api/lab/status/route.ts` (46) | `GET` (`:16`) | none | Freshness/provenance of `public/lab/manifest.json` | `Cache-Control: no-store` (`:41`); 503 when missing (`:44`) |
| `/insights.json`, `/insights.xml`, `/fa/insights.json`, `/fa/insights.xml` | `src/app/{fa/,}insights.{json,xml}/route.ts` | GET | none | Feeds | Not engagement; out of scope |

No other `route.ts` exists under `src/app`. `robots.ts:13` disallows `/api/lead` and `/api/public-mind/` but **not** `/admin/requests` or `/api/admin/requests`.

### 1.3 `POST /api/lead` — processing order (Observed, `route.ts`)

| Step | Line(s) | Rule | Failure response |
|---|---|---|---|
| 1 Origin check | 67-78 | `new URL(origin).host !== host` → reject; **skipped entirely if `Origin` or `Host` header is absent** | 403 `{errors:{form:'forbidden'}}` |
| 2 Body size | 80-84 | raw text ≤ 8192 chars | 413 `too_large` |
| 3 JSON | 86-91 | `JSON.parse` | 400 `invalid_json` |
| 4 Rate limit | 47-64, 93-96 | 5/hour per FNV-1a hash of client IP, **in-memory `Map`** (resets on restart, per process); `QV_RATE_LIMIT_PER_HOUR` override | 429 `rate_limited` |
| 5 Honeypot | 98-102 | `company_site` non-empty → fake success, nothing stored | 202 `{ok:true,id:'QV-ignored'}` |
| 6 Validation | 104-107 | `validateLead` (§1.4) | 400 `{ok:false,errors:{field:code}}` |
| 7 Idempotency | 112-122 | key ≤80 chars; fingerprint = sha256(`name\|email\|solution`)[:16]; same key + same fingerprint → same id; different payload → 409 | 200 `idempotentReplay:true` / 409 `idempotency_conflict` |
| 8 Catalog check | 156-158 | `getSolution(solution)` must exist | 400 `solution:'unknown'` |
| 9 **Durable first** | 163-167 | `appendLead` before any notification | 500 `storage_failed` |
| 10 Notify | 169-179 | SMTP → outbox fallback; record patched with `sent\|outbox_queued\|notify_failed` | – |
| 11 Respond | 181 | – | 200 `{ok:true,id}`, id = `QV-<base36 ts>-<2 hex bytes>` (`:124`) |

Client IP: `X-Real-IP` wins, else `X-Forwarded-For` parsed from the right by `QV_XFF_DEPTH` (default 1) (`:34-45`). Only the 32-bit hash is stored (`:140`).

### 1.4 Request contract — `validateLead` (`src/lib/lead/validate.ts:53-132`)

| Field | Rule | Error code | Required for |
|---|---|---|---|
| `intent` | one of `hiring, diagnostic, rebuild-function, infrastructure, partnership, solution_request, other` (`:7`) | `invalid_intent` | all |
| `name` | 2–100 chars | `required` / `too_long` | all |
| `email` | ≤254, `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$` | `required` / `invalid_email` | all |
| `org` | **required** for `solution_request`; ≤150 | `required` / `too_long` | `solution_request` |
| `website` | optional, http(s) URL ≤300 | `invalid_url` | – |
| `role` | ≤100 | `too_long` | – |
| `message` | ≥10 for non-solution intents; ≥3 if present for `solution_request`; ≤5000 | `required` / `too_short` / `too_long` | non-solution intents |
| `preferred` | `email` (default) or `linkedin` | `invalid` | – |
| `preferredLink` | optional URL ≤300 | `invalid_url` | – |
| `consent` | must be exactly `true` | `required` | all |
| `phone` | Persian/Arabic digits normalized; `^[+0-9\s()-]{4,30}$` | `invalid_phone` | – |
| `solution` | `^[a-z0-9-]{2,80}$`; required for `solution_request` | `invalid` / `required` | `solution_request` |
| `source` | optional; charset `[a-z0-9_.:-]{2,100}` else dropped → route stores `'unattributed'` (`route.ts:148`) | – | – |
| `company_site` | honeypot, must be empty (route-level) | – | – |
| `idempotencyKey` | string ≤80 (route-level, not in `LeadInput`) | – | – |
| `locale` | **not validated** — any string from the body is stored (`route.ts:128`), bounded only by the 8 KB body cap | – | – |

### 1.5 Stored record & where

**Record shape** (`src/lib/lead/store.ts:13-42`, written at `route.ts:125-153`): `id, createdAt, locale, intent, fields{name,email,org,website,role,message,preferred,preferredLink}, ipHash, status:'stored', notify, solution?, phone?, source?, idempotencyKey?, fingerprint?, pipeline{status:'new',updatedAt}`. Note: **consent is not recorded** (no timestamp, no policy version) — only enforced.

| Store | Location | Format | Local copy present? | Git-ignored? |
|---|---|---|---|---|
| Leads | `QV_LEAD_DATA` / `leads.jsonl` (default `.data/leads.jsonl`) (`store.ts:44-50`) | append-only JSONL; `updateLead/deleteLead` rewrite tmp+rename (`:79-120`) | Yes — 2 028 B (contents **not read**) | Yes (`.gitignore:48`) |
| Notification outbox | `QV_LEAD_OUTBOX` / `outbox.jsonl` (default `.data/outbox.jsonl`) (`notify.ts:30-33`) | JSONL jobs holding the **full rendered notification text incl. name, email, phone, message** (`notify.ts:133`) | Yes — 2 900 B | Yes (same rule) |
| Local test store | `.data-local-test/leads.jsonl` | JSONL | Yes — 1 019 B | Yes (`.gitignore:50`) |
| Owner email | SMTP (`nodemailer`, `notify.ts:94-121`) to `LEAD_NOTIFY_EMAIL`; bounded timeouts 8 s/5 s/10 s | – | – | – |

Retention: `purgeOlderThan(24 months)` exists (`store.ts:126-139`) and is exposed only through `scripts/leads-tool.mjs purge`. **Unknown** whether any scheduler on the VPS runs it; nothing in the repo schedules it.

Admin console: `/admin/requests` is a non-localised, client-only page (`src/app/(shared)/admin/requests/page.tsx`); token kept in component state only (`:25`); table shows received, status select, solution, company, name·email·phone, notify state, source (`:85-109`). Pipeline statuses: `new, contacted, discovery, proposal_sent, won, lost` (`route.ts:25`); `PATCH` records `actor:'owner'` (`:74`).

### 1.6 Duplicate / success / error handling summary

| Concern | Contact form | Solution request form |
|---|---|---|
| Double-click | `pendingRef` guard + disabled button (`LeadForm.tsx:63,79,295`) | `busy/done` guard (`SolutionRequestForm.tsx:111`) |
| Network retry after lost response | **creates a second lead** (no key sent) | returns the same `QV-` id (`route.ts:114-122`) |
| Dedupe by email/identity | none | none |
| 429 | `t.rateLimited` (`:87-91,285`) | `srv429` (`:146-150`) |
| 409 | n/a | `srvConflict` (`:151-155`) |
| Field errors | mapped to dictionary strings (`:45-59`) | mapped; **bug**: checks `se.email === 'invalid'` (`:162`) but the server emits `invalid_email` (`validate.ts:66`) → server-side email rejection shows the generic failure |
| Success | shows `{id}` reference (`:117-126`) | shows reference (`:183-192`) |
| Consent | checkbox → `consent: fd.get('consent') === 'on'` | client gate only; body always sends `consent: true` (`:136`) |
| Client vs server rule drift | – | client requires need ≥10 chars (`:94`), server ≥3 (`validate.ts:87`) |

### 1.7 Context carried per path

| Path | `intent` | `solution` | `source` | `locale` | Extra |
|---|---|---|---|---|---|
| Contact form | dropdown (6 options, default `diagnostic`; `?intent=` preselect validated against the same list, `LeadForm.tsx:17,33-36`) | – | – | UI locale | `preferred`, optional org/role/website |
| Solution request | `solution_request` (fixed) | locked slug, server re-validated | `?src=` (only `finder` is ever emitted, `SolutionFinder.tsx:137`) else `solutions` | UI locale | `phone`, optional need |
| Finder → contact | `other` via `?intent=other&src=finder` (`SolutionFinder.tsx:149`) | – | **dropped** (form ignores `src`) | UI locale | – |
| Mind → contact | `hiring` via `?intent=hiring` | – | – | UI locale | – |
| Leadership `mailto:` | subject-less mailto | – | – | – | not stored |

### 1.8 CTA labels per intent (EN / FA)

| Surface | EN | FA | Source |
|---|---|---|---|
| Header CTA → `/contact` | "Start a conversation" | "شروع گفت‌وگو" | `src/content/i18n/en.ts:157`, `fa.ts:157`; `Header.tsx:264,314` |
| Contact submit | "Send request" / "Sending…" | "ارسال درخواست" | `en.ts:513-514`, `fa.ts:513` |
| Intent option `hiring` | "Hiring / executive role" | (FA mirrors; parity test `test/i18n.test.ts`) | `en.ts:494` |
| Intent option `diagnostic` | "AI opportunity diagnostic" | – | `en.ts:495` |
| Intent option `rebuild-function` | "Rebuild one function" | – | `en.ts:496` |
| Intent option `infrastructure` | "Agent & intelligence infrastructure" | – | `en.ts:497` |
| Intent option `partnership` | "Transformation partnership" | – | `en.ts:498` |
| Intent option `other` | "Collaboration / other" | – | `en.ts:499` |
| Solution detail → request | "Request This Solution" | "درخواست این راهکار" | `src/content/solutions/index.ts:53` (used `solutions/[slug]/page.tsx:131,230,257`) |
| Solution request submit | "Submit request" / "Submitting…" | "ثبت درخواست" / "در حال ارسال…" | `SolutionRequestForm.tsx:26,44` |
| Finder submit | "Show suggestions" | "نمایش پیشنهادها" | `SolutionFinder.tsx:110` |
| Finder result → detail | "See how it works →" | "این راهکار چطور کار می‌کند؟" | `:135` |
| Finder result → request | "Discuss my need" | "بررسی نیاز من" | `:138` |
| Finder custom path → contact | "Describe your problem" | "شرح مسئله شما" | `:150` |
| Mind FAB | "Ask" | "گفت‌وگو" | `src/components/mind/strings.ts:61,130` |
| Mind → contact | "Contact Majid" (prompt: "Have a specific challenge worth discussing?") | "تماس با مجید" | `strings.ts:80-81,149-150` |
| Simulator exit CTAs | "Explore a workflow for your team" / "Explore the engineering evidence" / "Discuss a transformation challenge" | "مسیر بازطراحی بخش شما" / "شواهد مهندسی را ببینید" / "درباره یک چالش تحول گفت‌وگو کنیم" | `en.ts:34-36`, `fa.ts:34-36`; `ExploreExperience.tsx:338-340` |
| Home start guide | "Ask Quantiviq Mind" (secondary) | "از کوانتی‌ویک مایند بپرسید" | `src/content/home-guide.ts:38,79` |
| Leadership | email link + LinkedIn (external) + `/services` link | – | `leadership/page.tsx:201-207` |

### 1.9 Engagement risks

| Severity | Finding | Evidence |
|---|---|---|
| Medium | `listLeads()` parses every line with no `try/catch` — one corrupt line breaks the admin list, idempotency lookup and purge. | `store.ts:58-66` |
| Medium | Read-modify-write race: `updateLead/deleteLead` rewrite the whole file while `appendLead` may add a line (`await deliverOwnerNotification` sits between append and update). | `store.ts:52-56 vs 79-100`; `route.ts:164-176` |
| Medium | Rate limiter is per-process memory (multi-instance or restart = fresh budget). | `route.ts:47-64` |
| Medium | `ipHash` is 32-bit FNV-1a stored on the record — trivially reversible for IPv4 by enumeration; weak pseudonymisation. | `validate.ts:134-143`, `route.ts:93,140` |
| Low | Public `GET /api/lead` leaks `notify` channel and outbox depth and creates the data dir as a side effect of a GET. | `route.ts:19-26`, `store.ts:142-150` |
| Low | Admin API responses carry PII without `Cache-Control: no-store`; no rate limit on token attempts; `/admin/requests` is a client component (cannot export `robots` metadata) and is not in `robots.txt`. | `api/admin/requests/route.ts:30-59`; `robots.ts:13` |
| Low | `flushOutbox` stores a timestamp in `lastError` instead of the error (`trySendJob` swallows it); dead `void nowIds`. | `notify.ts:243,267` |
| Low | Legacy redirects (`/contact` etc.) always go to `/en/…`, ignoring the `qv_locale` cookie. | `src/middleware.ts:18-27,86-90` |
| Config | 17 runtime/build env vars are used but `.env.example` documents only `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_GITHUB_USER`: `QV_LEAD_DATA, QV_LEAD_OUTBOX, QV_NOTIFY_TRANSPORT, QV_MOCK_DELIVER, SMTP_HOST/PORT/USER/PASS/FROM, LEAD_NOTIFY_EMAIL, QV_XFF_DEPTH, QV_RATE_LIMIT_PER_HOUR, QV_ADMIN_TOKEN, MIND_UPSTREAM, QV_PREVIEW_ORIGIN, NEXT_PUBLIC_UMAMI_WEBSITE_ID` (+ `ZAI_API_KEY, MIND_*` for the Python service). | `.env.example`; grep of `process.env` |

---

## 2. Analytics

### 2.1 Wrapper (`src/lib/analytics.ts`, 117 lines)

- Allowlist of names **and** properties; unknown names or props are dropped (`:31-51,106-111`).
- `sanitize()` strips control chars and `@`, trims, caps at 100 chars; numbers pass through (`:53-59`).
- Collector-readiness queue: max 20 items, 15 s TTL, 800 ms poll; dropped if Umami never appears (`:69-102`).
- `oncePerSession(key)` via `sessionStorage` flag `qevt-1-<key>` (`:14-27`).

### 2.2 Event inventory (17 allowlisted, 16 fired)

| Event | Properties | Fired at | Once/session | Note |
|---|---|---|---|---|
| `meet_majid_view` | – | `src/components/exec/ExecutiveDialogue.tsx:214` | yes | /meet-majid only |
| `mind_session_start` | `surface` | `src/components/mind/useMindChat.ts:282` | yes, keyed by persona | fires on **first send**, not on open |
| `mind_session_complete` | `surface` | `useMindChat.ts:365` | **no — every successful turn** | name suggests once |
| `insight_read` | `slug, locale` | `src/components/InsightRead.tsx:18` | – | – |
| `contact_click` | `source` (= pathname ≤40) | `src/components/AnalyticsScript.tsx:31` (click delegation, 30 s global dedupe `:29`) | – | only anchors matching `/(en\|fa)?/?contact(?=\?\|#\|$)/` (`:27`) |
| `contact_submit_success` | `intent, locale` | `src/components/LeadForm.tsx:100` | – | – |
| `diagnostic_request` | `locale` | `LeadForm.tsx:99` | – | intent = diagnostic |
| `source_open` | `category, sid` | `MindFullPage.tsx:30`; `ExecutiveDialogue.tsx:208` | – | **not** fired from the floating panel |
| `simulator_run` | `scenario, locale` | `src/components/explore/ExploreExperience.tsx:208` | – | on wrapper scenario chip click only |
| `solutions_view` | `locale, source` | `src/components/solutions/SolutionsBrowser.tsx:18` | – | `source` never passed |
| `solution_view` | `solution, locale` | `src/components/solutions/SolutionCard.tsx:18` (onClick) | – | card click only |
| `solution_finder_start` | `locale` | `src/components/solutions/SolutionFinder.tsx:42` | – | fires **together with** complete |
| `solution_finder_complete` | `locale, outcome, bottleneck, type` | `SolutionFinder.tsx:43` | – | option keys only |
| `solution_request_start` | `solution, locale` | `SolutionRequestForm.tsx:120` | – | fires at **submit**, not at form view |
| `solution_request_success` | `solution, locale` | `SolutionRequestForm.tsx:174` | – | – |
| `solution_request_failure` | `solution, locale, reason` | `SolutionRequestForm.tsx:148,153,169,177` | – | `rate_limited, idempotency_conflict, server_rejected, network` |
| `solution_related_insight_click` | `solution, locale` | **never fired** | – | dead taxonomy entry; `ArticleSolutionBridge.tsx:18,22` uses bare `<Link>` |

### 2.3 Umami integration

| Item | Value | Source |
|---|---|---|
| Script | `/_q/script.js` (same-origin via nginx tunnel), `next/script` `afterInteractive` | `AnalyticsScript.tsx:39-46` |
| Website id | `process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID` (**build-time**; not in `.env.example`; a literal copy exists in `scripts/verify-analytics-events.mjs:9`) | `:13` |
| Attributes | `data-website-id`, `data-domains="quantiviq.xyz"`, `data-tag="q"`; **no `data-exclude-search`** | `:43-45` |
| Mounts | `src/app/[locale]/layout.tsx:129` (`page="site"`), `src/app/(exec)/layout.tsx:21` (`page="exec"`) | – |
| Not mounted | `src/app/(shared)/layout.tsx` → `/journey, /profile, /work, /notes, /open-source, /engineering, /resume, /admin/requests` have no tracker | – |
| Behaviour without id | script not rendered; `qEvent` still enqueues and polls for 15 s | `:37`; `analytics.ts:91-102` |
| Pageviews | Umami auto-track; query strings (`?intent=`, `?src=`, `?q=`) are part of the page URL (**Inferred** from Umami's default tracker behaviour; the pinned script version is UNKNOWN) | – |

### 2.4 Requested journey events — coverage matrix

| Journey signal | Status | Evidence / gap |
|---|---|---|
| Domain selection (solution category filter) | **Missing** | `cat` state at `SolutionsBrowser.tsx:16`, no event on change |
| Solution search / filter | **Missing** | `q` state `:15`, input `:42-48`, reset `:66` — no events; only `solutions_view` on mount |
| Finder start | **Unmeasurable** | fires on the same click as complete (`SolutionFinder.tsx:42-43`) → abandonment invisible |
| Finder complete | Present | `:43` |
| Recommendation selection | **Missing** | result cards use bare `<Link>` (`:128,134,137`); `SolutionCard` (which fires `solution_view`) is not used there |
| Solution detail view | **Partial** | only via `SolutionCard` click (`SolutionCard.tsx:18`); direct landings, `ArticleSolutionBridge.tsx:18,22` and home `FeaturedSolutions` are untracked |
| Simulator start | **Partial** | `simulator_run` on wrapper chip (`ExploreExperience.tsx:208`); the engine's own picker (`OrgSimulator.tsx:1675`) and Send/Rebuild CTAs emit nothing; role lens (`:189`) untracked |
| Simulator complete | **Missing** | machine `completed` (`machine.ts:121`) never emits |
| Evidence inspection | **Partial** | `source_open` on Mind page + exec; **not** in the floating panel (`QuantiviqMindPanel.tsx:60`); simulator OSS drawers (`ExploreExperience.tsx:240`) untracked |
| Contextual Mind entry | **Partial** | only `mind_session_start{surface}` on first send; FAB open (`QuantiviqMindLauncher.tsx:29`), `?q=` entry (`MindFullPage.tsx:38`) and the book → Mind link (`books/[slug]/page.tsx:133`) are untracked; no page context is sent |
| Engagement start | **Partial** | `solution_request_start` = submit click; contact form has no start event |
| Engagement submit | Present | `LeadForm.tsx:99-100`, `SolutionRequestForm.tsx:174` |
| Engagement failure | **Partial** | solution path only; contact 429/validation/network failures emit nothing |
| Leadership contact intent | **Missing** | `mailto:` at `leadership/page.tsx:201` not matched by `contact_click` regex |

### 2.5 Events that could carry sensitive content

| Event / channel | Assessment |
|---|---|
| `contact_click.source` | pathname only (no query); may contain an insight slug — low |
| `insight_read.slug`, `solution_view.solution`, `source_open.sid`, `simulator_run.scenario`, finder `outcome/bottleneck/type`, `mind_session_*.surface` | all enumerations or catalog ids — low |
| Umami pageview URL | **Inferred**: includes query string; `/mind?q=` is only ever built from curated book questions (`knowledge/index.ts:246-250`), so today low — but any future user-typed `?q=` link would leak free text |
| Form fields | never sent to analytics (grep: no `qEvent` call includes name/email/phone/message) |

---

## 3. Quantiviq Mind

### 3.1 Gateway — `src/app/api/public-mind/chat/route.ts` (94 lines)

| Item | Value |
|---|---|
| Upstream | `MIND_UPSTREAM` default `http://127.0.0.1:8210` (`:11`); POST `${UPSTREAM}/chat`, 70 s abort (`:60-65`) |
| Body contract | `session`: string 8–64; `messages`: 1–12 items, role `user\|assistant`, content 1–2000 chars; `locale`: `en\|fa\|undefined`; `scope`: `all, books, oss, flows, concepts, articles`; `persona`: `default\|executive` (anything else → `default`) (`:20-56`) |
| Forwarded | `{session, locale, scope, persona, messages}` (`:63`) |
| Upstream failure | 502 `{error:'unavailable', message_en, message_fa}` (`:66-71`) |
| Upstream non-OK | status + JSON body passed through verbatim (`:73-83`) — could surface upstream error detail |
| Success | SSE passthrough, `text/event-stream`, `no-cache, no-transform`, `X-Accel-Buffering: no` (`:85-93`) |
| Rate limiting at gateway | **none**; comment claims an "IP-hash abuse identity header" (`:5-6`) that the code never adds (only `Content-Type`, `:62`) — comment/code drift |

### 3.2 Upstream service (`public-mind/service/mind_service.py`, 642 lines; stdlib HTTP + SQLite + GLM)

| Control | Value | Source |
|---|---|---|
| Kill switch | `chat_enabled=false` in `config.json` (keys: `chat_enabled, host, port`) or `KILLSWITCH` file | `:13,31,33-36,407-412` |
| Per-session limit | 6 answered questions / hour (default persona); executive 24 | `:44,242-243,498-510` |
| Budgets | daily **USD 0.50**, monthly **USD 10** (defaults), per-token prices; refusal → 429 `budget` | `:46-49,511-525` |
| `hourly_request_limit: 8` | **defined, never enforced** (only DEFAULTS mention it) | `:45` |
| Usage log | SQLite `usage(ts, session, model, locale, prompt_tokens, completion_tokens, latency_ms, retrieval_ms, cost_usd, status, reason)` — **no prompt text** | `:102-105` |
| Session identity | client-chosen (`sessionStorage`, `useMindChat.ts:38-46`) → rotating the key resets the per-session quota; the daily budget is the only robust guard | – |
| URL allowlist | `^https?://(quantiviq\.xyz\|github\.com/MajidAsghariTabrizi)` | `:78-80` |
| Mock mode | no `ZAI_API_KEY` or `MIND_MOCK=1` → retrieval-only deterministic answer | `:14,61,71` |

### 3.3 Client surfaces and state (`src/components/mind/useMindChat.ts`, 386 lines)

| Item | Value |
|---|---|
| Shared hook | one sender for panel + page + executive (`:205`); `MAX_QUESTIONS = 6` client counter in React state (resets on reload) (`:25,214,271`) |
| Session keys | `mind-session` (public), `sessionKey` override for exec → separate quotas (`:201,207,298`) |
| Body sent | `{session, locale, persona \| scope, messages: full history ≤12}` (`:297-302`) |
| Streaming | SSE frames `sources` / `delta` / `done`; batched ~45 ms flushes; generation guard; abort → partial answer marked `incomplete` (`:322-380`) |
| Failure mapping | table below (`:305-321,354-357,368-374`) |

| Upstream condition | Client message | Retryable |
|---|---|---|
| `error:'disabled'` (503) | `disabledEn/disabledFa` — "switched off, use the contact page" | no |
| `session_limit` / `budget` (429) | upstream `message_*` or `limitReached` | no |
| other 429 / any 5xx / 502 | `message_*` or `serviceUnavailable`; question kept, one-tap resend | yes |
| other 4xx (incl. 400 validation) | generic `error` | yes |
| stream `done` with `status:'error'` | `serviceUnavailable` | yes |
| network exception | `serviceUnavailable` | yes |
| user Stop | partial kept, marked incomplete | – |

### 3.4 Context passing

| Channel | Status |
|---|---|
| `scope` (6 corpora) | selectable **only on the full page** (`MindFullPage.tsx:184-197`); the floating panel has **no scope selector** and always sends `all` (`useMindChat.ts:211`) |
| `persona` | `executive` on /meet-majid only |
| `?q=` | prefills the composer on the full page, control chars stripped, ≤2000, never auto-sends (`MindFullPage.tsx:36-40`) |
| `?book=` | emitted by `askMindLink(locale, q, book)` (`src/content/knowledge/index.ts:246-250`; used at `src/app/[locale]/insights/books/[slug]/page.tsx:133`) but **never read** — the page reads only `q` |
| Page context (path/referrer) | **none** — no field carries the originating page; "contextual" entry is limited to a prefilled question |

### 3.5 Source attribution UI (`src/components/mind/evidence.tsx`, 393 lines)

- `normalizeSources` dedupes by id or url+title (`:21-32`); `typeLabel` maps 7 types EN/FA (`:34-47`).
- `safeHref` allows **https only** on the two allow-listed hosts (`:50-53`); non-safe links render as text.
- `MindSources`: numbered "Sources (N) · View all"; `EvidenceInspector` = `role="dialog" aria-modal` with focus return (`:324`).
- Duplicate renderer: `QuantiviqMindPanel.tsx:15-48` exports its own `renderInline` (allows `http://` too, `:33`) that is **imported nowhere** — dead code with a looser link policy than the live one.

### 3.6 Every Mind entry point

| Entry | File:line | Behaviour |
|---|---|---|
| Floating FAB on all `[locale]` pages | `src/app/[locale]/layout.tsx:128` → `QuantiviqMind.tsx:15-18` → `QuantiviqMindLauncher.tsx:24-38` | label "Ask"/"گفت‌وگو"; suppressed on paths matching `/\/mind\/?$/` (`QuantiviqMind.tsx:17` — `/mind/flows` still shows it) and on conversion routes `solutions/*/request, solutions/find, contact` (`Launcher:18`); dynamic, `ssr:false` |
| FAB on `(shared)` EN pages | `src/app/(shared)/layout.tsx:57` (`locale="en"`) | same |
| Header nav + mobile sheet | `src/components/Header.tsx:86,288` | "Ask Quantiviq Mind" |
| Footer | `src/components/Footer.tsx:29` (localised), `:51` (`/en/mind` in EN branch) | – |
| About CTA | `src/app/[locale]/about/page.tsx:70` | "Ask Quantiviq Mind" |
| Leadership CTAs | `src/app/[locale]/leadership/page.tsx:70,211` | "Ask about my work and approach" |
| Home start guide | `src/content/home-guide.ts:38,79` → `HomeStartGuide.tsx:82` (locale-prefixed) | secondary CTA |
| Living-organization card | `src/content/living-organization.ts:15` → `/mind/flows` | – |
| Book page question | `src/app/[locale]/insights/books/[slug]/page.tsx:133` | `?q=&book=` deep link; `:160` → `/mind/flows#anchor` |
| Standalone pages | `src/app/[locale]/mind/page.tsx`, `mind/flows/page.tsx` | hreflang EN/FA, in sitemap (`sitemap.ts:33`) |
| Executive dialogue | `src/components/exec/ExecutiveDialogue.tsx:13-15` (uses `useMindChat`) | unlisted route |

---

## 4. Simulator — "Living Organization"

### 4.1 Component map

| Layer | File (lines) | Role |
|---|---|---|
| Home dialog | `src/components/living/LivingSimulator.tsx` (53) | `<dialog>` (`:51`) that dynamically imports the experience `embedded` (`:12,53`); mounted at `src/app/[locale]/page.tsx:52` |
| Experience wrapper | `src/components/explore/ExploreExperience.tsx` (344) | role lens, scenario chips, gate lab, OSS evidence drawers, static transcript, exit CTAs; mounts the engine (`:224`); also used at `/explore` (`src/app/[locale]/explore/page.tsx:46`) |
| Engine | `src/components/OrgSimulator.tsx` (2 018) | SVG stage, imperative `paint` via refs, controls, inspection dialogs, mobile list |
| State machine | `src/lib/sim/machine.ts` (240) | pure reducer, "SINGLE SOURCE OF TRUTH" (`:1-17`) |
| Geometry / time | `src/lib/sim/model.ts` (≈385), `src/lib/sim/timeline.ts` (≈335) | nodes/edges, old hops, new steps, durations |
| Copy | `src/content/simulator.ts` (243), `src/content/i18n/sim.ts` (≈888), `src/content/i18n/sim-data.ts` (≈339) | EN/FA labels via `makeSimData(locale)` |
| Hero artwork (not the simulator) | `src/components/living/{LivingHome,LivingScene,LivingAnatomy,LivingAtmosphere}.tsx`, `scene/{geometry,renderer}.ts` | WebGL tree hero; shares only the home context |
| Separate "Lab" | `src/components/lab/*` (8 files), `src/lib/lab/*`, `src/content/lab/*`, `src/app/[locale]/lab/page.tsx:82` | data-driven sections from a static snapshot; **the only caller of `/api/lab/status`** (`src/lib/lab/load.ts:70`, `LabApp.tsx:50`) |
| Static diagram | `src/components/OrgNervousSystem.tsx` (97) at `/system` | not interactive simulation |
| **Dead** | `src/components/OrgTransform.tsx` (566) | **no importers anywhere in `src/`**; its i18n blocks `sim.ts:456-495` (EN) and `:908-945` (FA) are dead too |

### 4.2 State — one authoritative simulation state plus four wrapper states

| State | Owner | Fields | Affects the animation? |
|---|---|---|---|
| `MachineState` (reducer) | `OrgSimulator.tsx:269` `useReducer(machine, initialMachine)` | `phase, morphT, T, signal, selectedNode, selectedEdge, paused, speed, layer, overlays{latency,human,knowledge}, manualLock, reachedNew, completed, runId` (`machine.ts:34-55`) | **yes** |
| Phases | `machine.ts:22-30` | `IDLE_OLD → SIGNAL_OLD → OLD_COMPLETE → TRANSFORMING → IDLE_NEW → SIGNAL_NEW → LEARNING → COMPARISON` | – |
| Events | `machine.ts:74-92` | 17 types; `PHASE_END` dispatched once per boundary so React never re-renders per frame (`:6-8`) | – |
| Controlled `signal` prop | wrapper ↔ engine synced by two effects (`OrgSimulator.tsx:274-287`); engine only accepts the prop in `IDLE_OLD/OLD_COMPLETE` | – | yes |
| Wrapper states | `ExploreExperience.tsx:145-149` | `role` (lens), `signal`, `gate`, `drawer` | **`role` and `gate` do not** — see §4.7 |
| UI-local state | `OrgSimulator.tsx:288-292,973` | `isMobile, reduced, edgeTip, cam, mobileMapOpen, visW` + ~30 refs for painting | presentation only |
| Persistence | `sessionStorage 'qv-sim-manual'` (`:932,1125`) | disables scroll-driven `SEEK` after first manual interaction | yes |

Verdict: the **simulation** has one authoritative state (the reducer). The role lens and the authority-gate choice are a second, disconnected state layer.

### 4.3 Scenario list (`src/content/simulator.ts:9-16`)

| Key | EN label | Note |
|---|---|---|
| `customer-issue` | CUSTOMER ISSUE | repeating failure in checkout |
| `product-signal` | PRODUCT SIGNAL | activation drop |
| `production-incident` | PRODUCTION INCIDENT | latency alarms on payments |
| `revenue-drop` | REVENUE DROP | forecast miss in one region |

FA labels via `signal_<key>` keys in `sim.ts` (`ExploreExperience.tsx:154`). Default `customer-issue` (`machine.ts:61`, mirrored at `ExploreExperience.tsx:147`).

### 4.4 Lens, era, playback, transcript, evidence, gates

| Concern | Implementation | Source |
|---|---|---|
| Lens (role) | chips from `dict(locale).explore.roles`, default `'ceo'`; purely presentational | `ExploreExperience.tsx:145,181-196` |
| Lens (layers) | 8 layer chips shown only after `reachedNew`; panel body from `S.layers` | `OrgSimulator.tsx:1640-1658` |
| Lens (camera) | `operational \| full` modes, zoom, reset view, fullscreen | `OrgSimulator.tsx:1444-1470` |
| Era | **derived, not a control**: `era = morph > 0.5 ? 'new' : 'old'`; phase label TRADITIONAL/RESTRUCTURING/AI-NATIVE | `OrgSimulator.tsx:342,1179-1184,1978-1984` |
| Era scrub | compare slider (Traditional ↔ AI-native) sets `morphT`, only in `COMPARISON` | `:1784-1800`; `machine.ts` SET_COMPARE_POSITION |
| Playback | primary CTA by phase: Send signal → Rebuild → Run again (`:1146-1155`); speed 1×/2× (`:1742-1748`); Replay (`:1749-1755`); Reset (`:1756-1758`); scroll-driven SEEK until manual lock (`:1100-1125`); reduced-motion + mobile via `matchMedia` (`:915-919`); pauses off-screen (`IntersectionObserver`, `:1081`) | – |
| Overlays | latency / human / knowledge toggles | `:1763-1783` |
| Status strip | entered / where / why / who / changed / learned, painted via refs | `:1806-1831` |
| Transcript | **static and deterministic**, built from `OLD_HOPS` (101 h ≈ 4.2 days, 17 handoffs) and `NEW_STEPS` (~12 min conceptual), inside `<details>` | `ExploreExperience.tsx:157-170,308-335`; `timeline.ts:30-43,192-212` |
| Evidence | 5 OSS source drawers, each badged "EXAMPLE STATUS"/"نمونه مفهومی", mapped to nodes (Onyx→Context assembly, OpenMetadata/WrenAI→…, HolmesGPT→Evaluation, Graphiti/WrenAI→Company Brain) with "No live integration" note | `ExploreExperience.tsx:97-104,227-278` |
| Inspection | node/edge dialogs with lines, latency contribution, "becomes" role | `OrgSimulator.tsx:1575,1606,1901`; copy `content/simulator.ts:82-110` |
| Authority gate (engine) | **scripted**: steps `gate` → `gate-open` "AUTHORITY GRANTED — the gate opens." for every run | `timeline.ts:202-203` |
| Authority gate (wrapper) | Approve / Reject / Ask for evidence → changes only the outcome paragraph + "Timeline record" text (12 copy variants) | `ExploreExperience.tsx:26-95,280-306` |
| API | **none** — the simulator makes no network calls (no `fetch` in `OrgSimulator.tsx` or `ExploreExperience.tsx`); `/api/lab/status` belongs to `/lab` | – |
| Analytics | `simulator_run` on wrapper chip click only | `ExploreExperience.tsx:208` |

### 4.5 Duplicated controls for the same selection

| Selection | Control A | Control B | Assessment |
|---|---|---|---|
| Scenario | wrapper chips `ExploreExperience.tsx:201-214` (tracked, with notes) | engine `commandBar` picker `OrgSimulator.tsx:1668-1680` (untracked; disabled outside `IDLE_OLD/OLD_COMPLETE`) | Both rendered on the same screen; sync via effects works but the hint "nothing to re-select" (`ExploreExperience.tsx:216-220`) exists only because the duplicate exists |
| Replay / Reset | desktop `controls` (`:1749-1758`) | mobile `sim-m-ctas` (`:1931-1940`) | responsive duplication; mobile tree omits speed, overlays, compare slider and layer chips |
| Layer | chip click (`:1645-1656`) | panel close ✕ (`:1626-1632`) | fine (open/close pair) |
| Close inspection | three ✕ buttons + background click (`:1196-1199,1580,1611,1906`) | – | fine |

### 4.6 Localisation leaks inside the simulator

| String | Where | Note |
|---|---|---|
| `aria-label="Playback speed, currently X times"` | `OrgSimulator.tsx:1745` | English under FA |
| `aria-valuetext="Traditional organization" / "AI-native organization"` | `:1794` | English under FA |
| `latByNode` values `'+3h', '+6h', '+4h', '+1d', '+18h', '+20h', '+26h', '4.2 DAYS'` | `:1835-1844` (mobile list only) | English units under FA |

`test/sim-i18n.test.ts` checks the dictionary bundles, not these in-component literals, so they pass the "zero EN leaks" test.

---

## 5. Tests, release scripts, CI

### 5.1 Runner

`"test": "node --import tsx --test test/*.test.ts"` (`package.json:13`). Local Node is **v24.13.0** (glob in `--test` supported since Node 21, so the Windows/cmd glob is fine). Tests were **not executed** in this audit (read-only mandate) — pass/fail status is **Unknown**.

### 5.2 `test/*.test.ts` (19 files, 156 cases)

| File | Cases | Covers |
|---|---|---|
| `analytics-queue.test.ts` | 4 | `qEvent` SSR no-op, immediate track, queue/drop, taxonomy rejection |
| `book-edition.test.ts` | 2 | book editions FA display text, Gregorian year |
| `content.test.ts` | 18 | SITE/PROJECTS/NOTES/CAPABILITIES/PRINCIPLES shape; nav intentions; SYSTEM_FLOW authority gate before action; buzzword ban; Smart Trader archived |
| `exec-dialogue.test.ts` | 6 | /meet-majid shell + noindex; no public links; sitemap exclusion; gateway persona validation; executive persona contract |
| `fa-search.test.ts` | 4 | Persian normalisation for search |
| `i18n.test.ts` | 7 | FA dictionary mirrors EN keys/array lengths; no empty FA strings; canonical codes; `{id}` placeholder |
| `insights-heading-labels.test.ts` | 3 | Persian heading fragments / ToC labels |
| `journey.test.ts` | 22 | journey scenes/nodes/evidence, confidentiality rule, experiments, graph geometry, Ask answers |
| `knowledge.test.ts` | 11 | 10 books (ISBN), 5 OSS layers, 12 flows, concepts, sources ledger |
| `lab.test.ts` | 4 | manifest self-describing; snapshot sanitised; contract shape; nine experts |
| `lead-outbox.test.ts` | 6 | outbox replay/ack/concurrency, dry-run, restart durability, idempotency at store level |
| `lead-store.test.ts` | 9 | store CRUD, purge window, health, notify transports, rendering |
| `lead.test.ts` | 11 | `validateLead` rules, `ipHash` |
| `mind-composer.test.ts` | 6 × surfaces | composer draft retention, IME/Shift+Enter, busy guard |
| `search-text.test.ts` | 4 | resource search variants |
| `seo-identity.test.ts` | 5 | identity constants, JSON-LD, rel=me |
| `sim-i18n.test.ts` | 9 | EN bundle verbatim; FA zero-leak on bundles; aria templates |
| `sim.test.ts` | 24 | totals, purity, full arc, replay determinism, SEEK/manual lock, gate copy, node overlap |
| `svc-sanitizer.test.ts` | 1 | safe SSE emitter |

**Coverage gaps (no test found for):** the `/api/lead` route handler itself (origin, size, 429, honeypot, idempotency HTTP flow); `/api/admin/requests` auth; `/api/lab/status`; `LeadForm` / `SolutionRequestForm` client error mapping (the `'invalid'` vs `invalid_email` bug is untested); `middleware.ts`; `LocaleSwitcher`; that events fire at the right call sites; `OrgTransform` (dead). Content parity for insights lives outside the runner (`scripts/insights-parity.mjs`).

### 5.3 Release / content-integrity scripts (`scripts/`)

| Script | Purpose | Notes |
|---|---|---|
| `scripts/public_deploy.py` (184) | one-shot deploy via `paramiko` (SFTP + SSH; `npm ci --omit=dev`, `npm run build`) | **password passed as CLI argument** (`:11`) → visible in process list / shell history |
| `scripts/deploy-public.sh` (151), `deploy-remote.sh` (161) | bash equivalents | hard-coded host/user in header comments |
| `scripts/deploy-focused-release.py` (483) | SHA-pinned `--inspect / --prepare <sha> / --activate <sha>` with protected-hash checks, dependency gate, health check, automatic rollback (`:435-437`) | the most disciplined path; password read from a local file (not printed) |
| `scripts/release-backup.py` (36) | pre-deploy backup on the VPS (git HEAD, mind config/db, nginx, systemd) | reads the SSH password from an absolute path outside the repo (`:13`) |
| `scripts/release-mind-deploy.py`, `mind-deploy-service.py`, `exec-deploy.py`, `rotate-ssh.py`, `remote.py` | service deploys / key rotation | not read in detail |
| `scripts/check-dual-vps-safety.py` (35) | read-only dual-VPS snapshot | hard-coded host, `root`, `AutoAddPolicy` (`:11-12`) |
| `scripts/leads-tool.mjs` (105) | `list/get/delete/purge/outbox/flush` — the only retention/deletion operator tool | dry-run semantics documented |
| `scripts/lab_snapshot_sanitize.mjs` (300) | builds `public/lab/snapshot.labpack` + `manifest.json` from the private snapshot with a secret/PII scanner | content-integrity gate for the Lab |
| `scripts/insights-validate.mjs` (260), `insights-parity.mjs` (210), `insights-check.mjs` (211), `insights-figcheck.mjs` | insights schema validator; 20-gate EN⟷FA parity; Playwright bilingual QA; figure check | only `qa:figures` is wired into `package.json` |
| `scripts/verify-analytics-events.mjs` (26) | end-to-end check that taxonomy events reach Umami | hard-codes the website id (`:9`) |
| `scripts/mind-build-knowledge.mjs` (411), `public-mind/eval/run_eval.py` | Mind corpus build + real eval | – |
| ~60 × `scripts/_*.py`, `_*.mjs`, `_*.cjs` | scratch ops (`_ksec_*`, `_lead_*`, `_ssh_*`, `_umami_*`, `_mcp_*`) | **60 are tracked** in git + 46 more untracked |

### 5.4 Repository hygiene (Observed)

| Item | Finding |
|---|---|
| CI | **None** — no `.github/`, no GitLab/Circle/Jenkins/Vercel/Netlify config. Whether the VPS runs timers for backup/purge is **Unknown**. |
| `.pyc` tracked | `scripts/__pycache__/public_deploy.cpython-314.pyc`, `public-mind/service/__pycache__/mind_service.cpython-314.pyc` |
| Root data exports, untracked **and not ignored** | `.data-tmp-analysis.json` (35 KB; `funnels,notes,pages,sessions,spike,urlChecks`), `.data-tmp-events2.json` (`distinctId,sessionId,path,referrer,country,…`), `.data-tmp-nginx.json` (3.4 MB; `h,m,p,r,s,t,ua`), `.data-tmp-sessiondetails.json`, `.data-tmp-sessions2/3.json` (`city,region,country,device,screen,language,distinctId`), `.data-tmp-users.json`; also `_exec_usage.sqlite`, `_exec_usage2.sqlite`, `_prod_v2.mjs`, `qa2.txt` — none matched by `git check-ignore` |
| `.gitignore` | lead stores correctly ignored (`:48,50`); only change on this branch adds `captures-ia/` |
| Many top-level capture dirs | `captures-*` × 20, `.data-local-test/`, 6 audit `*_REPORT.md` at root |

---

## 6. i18n

### 6.1 Dictionary structure

| System | Files | Mechanism |
|---|---|---|
| Main dictionary | `src/content/i18n/index.ts` (22), `en.ts` (559), `fa.ts` (559) | `LOCALES = ['en','fa']`; `Dict = typeof en`; `dict(locale)` returns `fa as unknown as Dict` (`:18-20`) → **TypeScript does not enforce FA parity**; parity is enforced at test time (`test/i18n.test.ts:7`) |
| Simulator labels | `src/content/i18n/sim.ts` (≈888; `simLabels.en/fa`), `sim-data.ts` (≈339; `makeSimData(locale)`) | separate bundle with its own parity test (`test/sim-i18n.test.ts`) |
| Lab | `src/content/lab/en.ts`, `fa.ts`, `index.ts` | `labDict(locale)` |
| Insights | `src/content/insights/ui.ts`, `heading-labels.ts` | UI strings separate from article bodies (`content/insights/{en,fa}/*.md`) |
| Mind | `src/components/mind/strings.ts` (193; `MIND_STRINGS.en/fa`, own `MindStrings` type) | – |
| Inline bilingual maps | `SolutionRequestForm.tsx:19-56` (`T.en/T.fa`), `ExploreExperience.tsx:26-139`, `leadership/page.tsx` (`CAREER_FA`), request page `:14-51` | component-local |
| Content `Bi` objects | `{en, fa}` on every entry in `src/content/*.ts` with `bi()` helper (`knowledge/index.ts:241-243`) | – |
| Ternaries | `locale === 'fa' ? … : …` throughout components | not auditable by the parity tests |

### 6.2 Locale resolution

| Step | Behaviour | Source |
|---|---|---|
| URL segment | `/en/…` and `/fa/…` are served as-is; visiting one **sets cookie `qv_locale`** (1 year, `SameSite=Lax`, no `Secure`) | `src/middleware.ts:66-76` |
| Root `/` | 307 → `/fa` **only if** the cookie says `fa`, else `/en`; never `Accept-Language` or IP | `:78-84` |
| Legacy paths | `/about, /contact, /services, /method, /system, /lab, /proof, /privacy` → 308 to the **`/en/`** version (cookie ignored); query preserved | `:18-27,86-90` |
| Trailing slash | 308 to canonical | `:60-62` |
| Redirect origin | production uses `SITE.canonicalUrl`; `QV_PREVIEW_ORIGIN=1` keeps request origin | `:44-53` |
| Matcher | skips `_next/static`, `_next/image` and any path with an extension; `/api/*` and `(shared)` routes pass through | `:95-98` |
| Layout | `[locale]/layout.tsx` rejects unknown segments with `notFound()` (`:100`), sets `<html lang dir>` (`:103`), `generateStaticParams` = both locales (`:26-28`) | – |
| `(shared)` routes | hard `<html lang="en" dir="ltr">` (`(shared)/layout.tsx:46`) | EN-only by design |

### 6.3 Language switcher href (`src/components/LocaleSwitcher.tsx`)

- Client component with two `<button>`s (not anchors) (`:43-62`).
- href = `pathname.replace(/^\/(en|fa)(?=\/|$)/, '/' + to)` → **path is preserved**; then `+ window.location.search + window.location.hash` (`:30-36`) → **query and hash preserved**.
- On non-locale pages (`(shared)` routes, `/admin/requests`) it links to `/`<to>` (home) (`:33`).
- Sets the cookie by hand: `document.cookie = 'qv_locale=…;path=/;max-age=31536000;samesite=lax'` (`:29`) — no `Secure`.
- Uses `router.push` → no `href`, so no open-in-new-tab, no prefetch, no `hreflang` affordance.
- Header/Footer links use `localePath()` (`Footer.tsx:14`, `Header.tsx:264`).

### 6.4 EN-only content exposed in FA routes

| Where | What | Source |
|---|---|---|
| Footer (FA) | links to `/journey, /profile, /work, /notes` flagged `english: true` (rendered with an "EN" badge) | `src/components/Footer.tsx:39-42` |
| Leadership (FA) | `/journey` and `/resume` with explicit `lang="en"` mark | `src/app/[locale]/leadership/page.tsx:157-158` |
| Simulator (FA) | three hard-coded English `aria-*` strings and the mobile latency units | §4.6 |
| Floating Mind on `(shared)` pages | always `locale="en"` | `(shared)/layout.tsx:57` |
| Contact validation summary | inline bilingual ternary (not in dictionary) — acceptable but outside parity tests | `LeadForm.tsx:282` |
| Solution request / finder / explore copy | inline bilingual ternaries, outside `test/i18n.test.ts` | see §6.1 |
| Insights FA | parity enforced only by `scripts/insights-parity.mjs` (not in `npm test`) | – |

---

## 7. Not known / not verified

- Production runtime values of every env var listed in §1.9; whether SMTP or the outbox is live.
- Whether any cron/systemd timer runs `leads-tool purge` or `release-backup.py`.
- Whether the test suite currently passes (not executed).
- Umami's exact treatment of query strings for the pinned tracker version (§2.3 is Inferred).
- Contents of `.data/*.jsonl` and `.data-tmp-*.json` (deliberately not read; shapes only).
- Node version on the VPS (local is v24.13.0).
