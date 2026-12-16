# Website audit — quantiviq.xyz (Stage 1 of the repositioning brief)

**STATUS: AT RISK — a positioning problem, not an engineering problem.** Audit date 2026-12-16. Read-only: nothing on the site, server or analytics was changed. Branch: `repositioning/master-brief-20261216` at `63112b2`.

## 1. Headlines

1. **A qualified visitor cannot tell in five seconds what Quantiviq does, for whom.** The homepage opens with a thesis ("Organizations should think. Not just operate.") and its first actions are *Get an AI pilot plan*, *Explore the Simulator*, *Explore a living organization*. The primary navigation offers 5 groups and 26 links. There is no "what we do" statement and no conversation-led call to action above the fold.
2. **Two truthfulness issues sit in the evidence.** (a) Phoenix is labelled *PUBLICLY VERIFIED* for "39,538 shadow decisions · 0 unauthorized actions · $0 moved", but no public artifact carries that count (the public ledger has 2 lines) and the GitHub README still calls the project "production-grade". (b) Two real, MIT-licensed repositories — **Bandpass** and **Credence** — are absent from the site, while "Brain" has no public repository at all.
3. **The engineering fundamentals are strong and must not be rebuilt.** 292 pages: exact EN/FA parity, one H1 and a meta description on every page, canonical on 291, hreflang on every indexable localized page, zero horizontal overflow at 8 widths from 320 to 1920 px, zero console errors, zero images missing alt text, skip link and visible focus.

## 2. Scope and method

| Item | Value |
|---|---|
| Production | `origin/main` `63112b2` (Inferred from the 2026-12-11 release record; build id not re-verified) |
| Live crawl | Headless Chromium, one desktop load per URL + measurements at 1920/1440/1366/768/430/390/375/320 px; 354 URLs in 1,224 s (`scripts/audit/live_crawl.py`) |
| Seeds | Live `sitemap.xml` (135 URLs) + `docs/ia/audit/routes.json` (213), then every internal link to closure |
| Head tags | Fetched from server-rendered HTML without running JavaScript (`scripts/audit/enrich_breakdown.py`) |
| Outbound links | 144 unique external links, HEAD then GET (`scripts/audit/external_links.py`) |
| Contrast, keyboard, menu | `scripts/audit/contrast_check.py`, `scripts/audit/keypage_checks.py`, `scripts/audit/_menu_check.py` |
| Repository | Worktree at `63112b2`; GitHub REST API for the owner's public repositories |
| Analytics | Requests to `/_q/` were blocked during every check, so this audit added nothing to Umami |
| Not crawled | `/admin/requests` (private lead inbox), `/api/*`, `/design-system` |

**Crawler corrections (both mine, both removed from the evidence):** the first crawl normalised external links onto the site origin and reported 62 false 404s; a case-sensitive regex briefly reported "0 pages with hreflang". The scripts are fixed and the numbers below come from the corrected runs. Full per-URL evidence: `docs/route-inventory.md`, `docs/website-audit/raw/`, 24 screenshots in `docs/website-audit/shots/`.

## 3. What the site is built on (Observed)

| Area | Finding |
|---|---|
| Framework | Next.js 14.2.18 (App Router), React 18.3.1, TypeScript. No package manager declared in `package.json`. |
| Entry points | `src/app/[locale]` (EN + FA), `(shared)` (unlocalized builder tree: `/work`, `/notes`, `/journey`, `/profile`, `/resume`), `(exec)` (unlisted dialogue), `api` (8 route handlers), `middleware.ts` (locale negotiation) |
| Pages | 36 `page.tsx`, 4 layouts, 8 route handlers |
| Styling | 11 hand-written CSS files in `src/app` (`globals.css`, `silver-bullet.css`, `home-v2.css` …); no Tailwind, no UI framework |
| Content | Typed TypeScript registries in `src/content` — no CMS, no Markdown |
| SEO | `generateMetadata` + `src/lib/social.ts` (`socialMeta`: canonical, hreflang, Open Graph, Twitter); `sitemap.ts`, `robots.ts`, `manifest.ts` |
| Analytics | Cookieless Umami through same-origin `/_q/`; 32 events in `docs/ia/ANALYTICS_EVENT_CONTRACT.md`; no consent banner (see `docs/discoverability/06_PRIVACY_EVALUATION.md`) |
| Contact | `LeadForm` → `POST /api/lead` (`src/app/api/lead/route.ts`): origin check (403), payload size cap (413), JSON and field validation (400), rate limit 5/hour per hashed IP (429), honeypot, idempotent replay; `nodemailer` for delivery; `/admin/requests` inbox |
| Tests | `npm run test / typecheck / lint`; Python Playwright scripts under `scripts/ia` (`e2e_journeys.py`, `link_audit.py`, `perf.py`, `route_inventory.py`) |
| CI | Not known: no workflow files were inspected in this stage |

## 4. Route inventory summary

292 URLs return 200: **EN 135 · FA 135 · unlocalized 22**. No redirects, no server errors, no broken internal links. All 135 sitemap URLs return 200 and none is noindex.

| Page type | URLs | Median words | Notes |
|---|---:|---:|---|
| Solution detail | 82 | 807 | 40 solutions + the finder, × 2 locales; **66 are noindex** |
| Conversion (`/request`) | 80 | 100 | 40 × 2; noindex; all have a form |
| Article | 46 | 2,374 | 20 articles + author + methodology, × 2 |
| Book library | 22 | 282 | 10 books + index, × 2 |
| Topic hubs, `/engineering`, `/meet-majid` | 12 | 254 | `/meet-majid` unlisted, noindex |
| Field notes | 11 | 163 | unlocalized; no Open Graph image |
| Mind (`/mind`) | 4 | 716 | pilot plan + chat |
| Project case studies | 4 | 1,058 | Phoenix, Smart Trader, Free Best Router, Universal Engineering Agent |
| Work indexes (`/proof` ×2, `/work`) | 3 | 317 | two overlapping indexes |
| Founder (`/profile`, `/resume`, `/journey`) | 3 | 789 | unlocalized |
| Home · About · Contact · Leadership · Services · Method · System · Explore · Insights · Lab · Privacy | 2 each | 132–1,652 | full EN/FA pairs |
| Open-source index (`/open-source`) | 1 | 391 | unlocalized |

## 5. Findings by severity

Badge key: **O** = Observed in this audit · **I** = Inferred · **U** = Unknown, not verified.

### Critical — they defeat the brief's first outcome or risk an untrue claim

| ID | Finding | Evidence |
|---|---|---|
| C1 | **Offer is thesis-first, not customer-first.** Hero eyebrow "THE AI-NATIVE ORGANIZATION"; H1 "Organizations should think. Not just operate."; CTAs lead to a plan tool and a simulator. | O — `/en`, `/fa` copy; `src/content/nav.ts` |
| C2 | **Phoenix evidence label overstates verifiability.** Site says PUBLICLY VERIFIED; public `DECISION_LEDGER.ndjson` has 2 lines, `GATE_STATUS.json` and three shadow reports contain no such count; provenance is "MISSION + BRAIN-H", artifact "—". | O — `docs/journey/JOURNEY_EVIDENCE_MAP.md:88-89`; GitHub tree |
| C3 | **Phoenix's public README contradicts its status.** "A production-grade, AI-assisted financial intelligence and execution system" vs site "RETIRED 2026-09-17"; repository is not archived and has no licence. | O — GitHub README, repo metadata |
| C4 | **The conversion path mixes two audiences.** `/contact` offers "Hiring / executive role" as the first topic; `/leadership` is headed "FOR EXECUTIVES, FOUNDERS & HIRING TEAMS" and ends "Hiring? Talk directly." | O — live copy |
| C5 | **Founder positioning in the brief is unpublished and unverified on the site.** The brief credits "digital marketplaces, online grocery, monetization, retail media"; the site says only "product leadership, marketplace operations and building AI systems" and lists no employers. | O — `/en/about`, `/resume` |

### High — they cost visibility, credibility or conversion

| ID | Finding | Evidence |
|---|---|---|
| H1 | **80% of the solution catalogue is invisible to search.** 32 of 40 solutions (64 pages) plus the finder are `noindex`. | O — head tags |
| H2 | **Navigation overload.** 5 groups, 26 primary links, a language switch, a persistent CTA and a floating Mind launcher. | O — `nav.ts`, tab order |
| H3 | **80 thin request pages are the main conversion path** (median 100 words each) instead of one strong contact flow. | O — `/route-inventory.md` |
| H4 | **Metadata hygiene.** 51 titles over 65 characters (longest 127, on book pages); 18 descriptions outside 70–178; `x-default` on only 28 pages; 10 Persian book pages missing from the sitemap; 11 pages without an Open Graph image. | O |
| H5 | **Real projects missing from the evidence.** Bandpass v0.1 (MIT) and Credence v0.2.1 (MIT) are on GitHub but not on the site. | O — GitHub API |
| H6 | **Two outbound references are dead.** A prosci.com PDF cited by two articles and an Open Library ISBN on the *Rewired* page (EN + FA). | O — 122/144 links OK, 15 blocked to bots, 5 unreachable |
| H7 | **Layout shift on the two interactive pages.** CLS 0.200 `/en/contact`, 0.213 `/fa/contact`, 0.190 `/en/mind` and `/fa/mind`. | O — warm lab, analytics blocked |
| H8 | **Profile heading overclaims.** `/profile` says "Production systems, not side projects." while 2 of its 4 systems are retired or archived and 1 is a reference implementation. | O + I |

### Medium

| ID | Finding | Evidence |
|---|---|---|
| M1 | Thin core pages: About 160 words, Contact 132, Method 237. | O |
| M2 | Nine of twenty article titles carry "AI Transformation" or "AI-Native"; the brief bans the first as a catch-all. | O — `/en/insights` |
| M3 | Book library (22 pages, ~280 words each, third-party titles) sits in the primary navigation. | O |
| M4 | Sitewide JSON-LD is `Person` + `ProfessionalService` on 291 pages, including articles; only 28 pages carry `x-default`. | O |
| M5 | Default Next.js 404 page: title "404: This page could not be found.", H1 "404", English only, unbranded. | O |
| M6 | Two pages render without the tracker: `/fa/solutions/persian-voice-operator`, `/journey`. | O |
| M7 | Tap targets under 24 px: 22 SVG controls on `/lab` (23×23), wordmark link 17 px tall, breadcrumb links 21 px. | O — `keypage-checks.json` |
| M8 | Contrast: 2–6% of text nodes below AA on six key pages — a 10 px dropdown caret at 3.44:1 and a 13 px CTA label on solution pages measured at 1.0:1. | O; the 1.0:1 label is **U** (probably a gradient the sampler cannot resolve) |
| M9 | Contact page shows the honeypot's label text ("Company website (leave empty)") in the rendered text. | O in text; **U** whether it is visible on screen |
| M10 | Four pages load a late LCP element (5–10 s in the warm lab): `/en/about`, `/fa/insights/author`, two solution pages. | O — warm lab; cold pass still needed |

### Low

L1 `/meet-majid` has no canonical, JSON-LD or OG image (unlisted). L2 `/en/solutions` lacks `x-default` while `/en/system` has it. L3 Persian titles are longer than English on average (51 over-length titles include both locales). L4 The brief's event names do not match the 32-event contract (mapping needed, not renaming).

## 6. The brief's target against the live site

| Dimension | Brief target | Live today | Gap |
|---|---|---|---|
| Category | AI Product & Decision Systems Studio | "The AI-native organization" (thesis) | Reposition lead message; keep the thesis as a point of view |
| H1 | Build better decisions into your business. | Organizations should think. Not just operate. | Rewrite |
| Primary CTA | Discuss a Project | Start a conversation (persistent) + Get an AI pilot plan (hero) | Keep "Start a conversation" wording; make it the hero's first action |
| Navigation | Home · What We Do · Work · Insights · About · Contact | Solutions · Approach · Evidence · Knowledge · About (26 links) | 5 groups → 5 items + CTA |
| Offer | 3 pillars | 40 solutions in 6 business areas + 4 service paths | Regroup; pillars already exist as the 4 service paths |
| Work | Evidence-first, 3–5 case studies | 4 case studies + an 8-item evidence registry with lifecycle and verification levels | Add Bandpass, Credence; fix Phoenix label |
| Founder | Credibility without a CV | About (160 words) + leadership page aimed at hiring teams + profile, résumé, journey | Shift audience; verify claims |
| Articles | 4 foundational pieces | 20 paired articles of 2,200–3,400 words | 3 of 4 overlap existing articles; 1 is new |
| Languages | English primary, Persian preserved | Exact EN/FA parity (135/135) | Preserve parity for every change |

## 7. What is already right (keep)

- **Evidence discipline.** Every project carries a lifecycle (released · in-use · retired · archived · experimental) and a verification level; simulators state "Synthetic scenario. No client data, no live integrations, no invented ROI numbers."; each solution says "not a shipped product or a verified customer outcome".
- **No fabricated proof.** Zero testimonials, client logos, customer counts or awards found in `src`. 22 article pages make numeric statements, all with cited sources.
- **Bilingual by construction.** One typed registry renders both locales; 0 pages mix scripts unintentionally.
- **Accessibility baseline.** One `main`, `header`, `footer` and three labelled `nav` landmarks; skip link; visible focus on every header stop tested; `lang`/`dir=rtl` on Persian pages; 0 running animations under `prefers-reduced-motion`.
- **Lead endpoint hardening** and cookieless measurement (see section 3).
- **Performance floor.** Warm-lab medians: TTFB 46 ms, LCP 280 ms (p90 704 ms), CLS 0.000, 426 KB over 32 requests, HTML 49 KB.

## 8. Unknowns and limits of this audit

- **Not known:** whether `63112b2` is the exact production build; whether the 1.0:1 CTA label is genuinely invisible; whether the honeypot field is visible; cold-cache Core Web Vitals from real users (Umami holds no web-vitals events); the legal basis for `ProfessionalService` schema.
- Founder employment history, dates and titles are deliberately not published on the site, so they could not be verified from it.
- Mobile menu: the button has an accessible name and `aria-expanded`; focus trapping and Escape behaviour inside the opened menu were not exercised.
- Visual quality of the 24 screenshots was not judged (the auditor does not read images); they are evidence for human review.

## 9. Where the work goes next

`docs/brand-positioning.md` records the positioning decision; `docs/implementation-plan.md` holds the stage plan, URL and redirect map, content migration map and the owner-approval list; `docs/claims-register.md` lists every claim and its publication status.

**Outcome (2026-12-16).** Stages 2–8 of the plan were implemented on branch
`repositioning/master-brief-20261216`, verified (169-page crawl with all content checks at 0,
axe-core 0 critical/serious over 68 views, 54-row overflow sweep at 0, contact journey 9/9,
`npm test` 217/217) and deployed to https://quantiviq.xyz as release `release/2026-12-16`.
Stage records: `docs/repositioning/STAGE_2_RECORD.md` … `STAGE_8_RECORD.md`;
deployment, verification and rollback: `docs/repositioning/RELEASE_AND_ROLLBACK_PLAN.md` and
`docs/repositioning/PRODUCTION_RELEASE_REPORT.md`. The findings in §5 are addressed or explicitly
kept by owner decision — the open items (native Persian review, screenshot visual review, WCAG 2.2
target size on breadcrumbs) are listed in `STAGE_8_RECORD.md` § "Known and deliberately not fixed".
