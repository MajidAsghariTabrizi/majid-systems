# Implementation plan — Quantiviq repositioning (Stages 2–8)

**STATUS: PLANNED — nothing in Stages 2–8 has started.** The plan waits for the owner's sign-off on `docs/website-audit.md` and on decisions D1–D5 in `docs/brand-positioning.md`. Fallbacks are defined so the work can proceed with verified content if a decision is pending.

## 1. Principles

1. **Addresses are stable.** No public URL changes without a permanent redirect. By default, none change.
2. **Two locales, one source.** Every localized change ships in English and Persian together.
3. **Evidence first.** No sentence goes live unless its claim is marked Approved in `docs/claims-register.md`.
4. **Small, reviewable stages.** One branch (`repositioning/master-brief-20261216`), one commit group per stage, verification at the end of each.
5. **No deployment without explicit owner authorization.** This is a mission hard stop, not a preference.

## 2. Navigation: from five groups to four items

| Today (5 groups, 26 links) | Target |
|---|---|
| **Solutions** — All solutions · Find your solution · Mind pilot · 6 business areas | **What We Do** → `/services`: three pillars, then *All 40 solutions* (`/solutions`) and *Find the right approach* (`/solutions/find`) |
| **Approach** — System · Living Organization · Method · Services | *Method* becomes "How we work" (`/method`) under What We Do. *System* and *Explore* move under Work as architecture and demo. |
| **Evidence** — Proof · Built systems · Engineering · Open source · Laboratory | **Work** → `/proof`: case studies, open source, demos (Explore, Mind, Lab), architecture |
| **Knowledge** — Insights · Book Library · Field notes · Ask Quantiviq Mind | **Insights** → `/insights`: articles and field notes. Books move to the footer. |
| **About** — Founder · Leadership · Journey · Builder Profile · Résumé | **About** → `/about`: company, founder (`/leadership`), profile and résumé. Journey is linked from the founder page. |
| Persistent CTA "Start a conversation" and floating Mind launcher | Kept |

Result: four top-level items plus the CTA; second-level links live in the desktop dropdown, the mobile sheet and the footer. Labels stay in `src/content/nav.ts` so header, sheet and footer cannot drift.

## 3. URL plan and redirect map

| Route group | URLs | Action | Redirect |
|---|---:|---|---|
| `/en`, `/fa` (home) | 2 | Rewrite per brief `5 | — |
| `/services` | 2 | Rewrite as the "What We Do" hub | — |
| `/services/ai-decision-intelligence`, `/services/product-strategy-and-transformation`, `/services/ai-product-engineering` | 6 | **New** (EN + FA) | — |
| `/solutions` | 2 | New intro: the library of 40, grouped by pillar | — |
| `/solutions/[slug]` | 80 | Keep; add pillar label and breadcrumb | — |
| `/solutions/[slug]/request` | 80 | Keep; share one form component with `/contact` | — |
| `/solutions/find` | 2 | Keep | — |
| `/method` | 2 | Rewrite: Understand · Validate · Design · Build · Measure | — |
| `/system` | 2 | Keep; linked from pillar 3 and Work | — |
| `/proof` | 2 | Rewrite as the Work index | — |
| `/work` | 1 | Keep as the case-study list | Optional 301 → `/proof` (owner) |
| `/work/[slug]` | 4 | Template: add "what the evidence does and does not show" and "Limitations" | — |
| `/work/bandpass`, `/work/credence` | 2 | **New**, written from the repositories (English; shared tree) | — |
| `/engineering`, `/open-source` | 2 | Keep; linked under Work | — |
| `/explore`, `/mind`, `/lab` | 8 | Keep; labelled as demonstrations | — |
| `/insights`, `/insights/[slug]` | 48 | Template update; one new article (EN + FA); six titles revised | — |
| `/insights/marketplace-monetization-incremental-value` | 2 | **New** after fact-check | — |
| `/insights/books/*` | 22 | Keep; footer link; Persian pages added to the sitemap | — |
| `/notes/*` | 11 | Keep | — |
| `/about` | 2 | Rewrite as the company page | — |
| `/leadership` | 2 | Rewrite as the founder page | — |
| `/profile`, `/resume`, `/journey` | 3 | Keep; linked from the founder page; résumé gets a real PDF | — |
| `/contact` | 2 | Rewrite the form per brief `12 | — |
| `/legal/privacy` | 2 | Verify against actual data handling | — |
| `/meet-majid` | 1 | Keep unlisted | — |
| Not-found page | — | **New**, branded, EN + FA | — |

**Redirect map: empty in Stages 2–7.** All 292 addresses survive. The single candidate (`/work` → `/proof`) is optional and requires owner approval because `/work` may be linked from outside.

## 4. Content migration map

| Brief section | Destination |
|---|---|
| `5 Homepage (8 sections) | `/en`, `/fa` |
| `6.1 Services overview | `/services` |
| `6.2–6.4 Three pillars | `/services/<pillar>` (new) |
| `7.1 Work index | `/proof` |
| `7.2 Phoenix | `/work/phoenix` — existing page plus "what the 39,538 figure represents" and "Limitations" |
| `7.3 Bandpass | `/work/bandpass` (new), description taken from the README, not the brief |
| `7.4 Brain | An owner-attested card on `/proof`; a page only if the owner approves, with no repository claims |
| `7.5 Credence, Universal | `/work/credence` (new); `/work/universal-engineering-agent` exists |
| `8 About | `/about` |
| `9 Founder | `/leadership` |
| `10 Résumé | `/resume` (HTML) and a generated, selectable-text PDF |
| `11.3 Article 1 "AI Is Not a Strategy" | Folded into `prioritizing-high-value-ai-missions` and `ai-adoption-is-not-ai-transformation` (no new URL) — owner may override |
| Article 2 "A Prototype Is Not a Product" | Update `/insights/from-ai-prototype-to-production` |
| Article 3 "Marketplace Monetization" | **New**: `/insights/marketplace-monetization-incremental-value` |
| Article 4 "Human Oversight" | Update `/insights/human-in-the-loop-vs-human-on-the-loop` |
| `12 Contact | `/contact` and the 80 request pages (one form component) |
| `13 Visual system | Tokens unchanged; hierarchy and components only |
| `18 Events | Taxonomy v3 (section 6) |

## 5. Stages

**Progress 2026-12-16 (final):** Stages **2–8 all DONE** on branch `repositioning/master-brief-20261216`, merged, gated and **deployed to https://quantiviq.xyz** as release `release/2026-12-16` (build SHA `0813d44`; deploy #1 `7dfb65b` and deploy #2 `f545642` were superseded by the two production-only fixes found during live verification). Records: `docs/repositioning/STAGE_2_RECORD.md` … `STAGE_8_RECORD.md`, `RELEASE_AND_ROLLBACK_PLAN.md`, `PRODUCTION_RELEASE_REPORT.md`. Verification at release: `npm test` 217/217, `insights-validate` ALL PASS (21 EN + 21 FA), crawl 169 pages all checks 0, axe 68 views 0 critical/serious, 54-row sweep overflow 0, contact journey 9/9. One requirement is still open and is recorded as such: an image-capable **visual review of the screenshots** (this session's model has no image input) — screenshots are in `captures-ia/shots/stage8/`.

Prerequisite for Stage 2: the worktree has no `node_modules`; install from the lockfile (or junction to the main checkout) and confirm `npm run typecheck`, `lint` and `test` pass before the first edit.

| Stage | Scope | Main files | Verification | Exit criteria |
|---|---|---|---|---|
| **2 Architecture and design system** | Pillar registry (EN/FA); nav to four items; shared components: pillar card, section header, CTA variants, form field and error, article header, table of contents, references, project card with status label; branded not-found page | `src/content/pillars.ts` (new), `src/content/nav.ts`, `src/components/*`, `src/app/[locale]/not-found.tsx` | `npm run typecheck && npm run lint && npm run test`; header and footer captured at 320/768/1366 | All checks green; four items plus CTA in both locales; no route removed |
| **3 Homepage** | Eight sections per brief `5 with reconciled copy (EN + FA); hero uses the existing signature visual; three work cards only from Approved claims; founder section with approved wording or the fallback | `src/app/[locale]/page.tsx`, `src/content/i18n/*` | Crawl of `/en` and `/fa` at 8 widths; event check for `cta_click` | One H1; two hero actions; 0 overflow; Persian and English carry the same sections |
| **4 Core pages** | What We Do hub; three pillar pages; About; Founder; Contact form (name, work email, company, role, topic, context, optional budget and timeline, consent where required); request pages reuse the form; success only after the server confirms | `src/app/[locale]/services/**`, `about`, `leadership`, `contact`, `solutions/[slug]/request`, `src/components/LeadForm*` | Form end-to-end: valid → stored and sent; invalid → 400 with field errors; limit → 429 | Six new or rewritten pages in both locales; form test evidence saved |
| **5 Work** | Work index on `/proof`; case-study template; Phoenix label corrected; Bandpass and Credence pages from their READMEs; profile heading reworded | `src/app/[locale]/proof`, `src/app/(shared)/work/**`, `src/content/projects.ts`, `src/content/model/index.ts` | Link check; register cross-check (every number on a project page is in the register) | Every project page shows lifecycle, verification level, what the evidence shows and its limits |
| **6 Insights** | Article template (standfirst, author, dates, reading time from content, table of contents, references, related, one CTA, schema); article 3 published after fact-check with primary references; articles 2 and 4 updated; six titles revised | `src/app/[locale]/insights/**`, `src/content/insights/index.ts` | Rendered-article checks: word count, heading order, reference list resolves | New article live in EN + FA with at least 5 primary references; 0 dead citations |
| **7 SEO, accessibility, performance** | 51 titles and 18 descriptions fixed; `x-default` everywhere; Persian book pages in the sitemap; OG images for notes; page-specific JSON-LD (Organization and WebSite on home, Person on founder, Article, Breadcrumb, SoftwareSourceCode); `ProfessionalService` only if confirmed; CLS fix on `/contact` and `/mind`; tracker on the 2 missing pages; tap targets and contrast fixes | `src/lib/social.ts`, `src/app/sitemap.ts`, JSON-LD components, CSS | Re-run `scripts/audit/live_crawl.py` and compare with this audit; axe-core on 20 pages; keyboard pass; cold-cache performance on home, pillar, project and article pages | 0 titles over 65; 0 descriptions out of range; CLS under 0.1 on all pages; 0 axe serious violations |
| **8 Regression and release preparation** | Full QA matrix (section 7); release notes; rollback instructions; owner review package | `docs/release/**` | Section 7 | All matrix rows have evidence; owner authorization requested in writing |

## 6. Analytics: extend the 32-event contract, never rename

| Brief event | Event in the contract today | Plan |
|---|---|---|
| primary_cta_click | `cta_click` | Keep; add `placement` and `role: "primary"` |
| secondary_cta_click | `cta_click` | `role: "secondary"` |
| service_page_view | `solution_view` | Pillar pages send `solution_view` with `type: "pillar"` |
| project_card_click | — | **New** `project_card_click` {project, surface} |
| article_view | — | **New** `article_view` {slug, topic} |
| contact_form_start | `contact_start` | Keep |
| contact_form_submit | `contact_submit_success` | Keep |
| contact_form_error | `contact_submit_failure`, `solution_request_failure` | Keep |
| outbound_github_click, outbound_linkedin_click | `source_open`, `leadership_contact_intent` | **New** `outbound_click` {target: github or linkedin} |

Additions are allowlisted as taxonomy **v3**. v1 and v2 names stay untouched so the Umami history remains comparable. Events never carry form content, names, email addresses or message text.

## 7. QA matrix (evidence required for each row)

| Area | Check | Method |
|---|---|---|
| Functional | Every navigation link and CTA resolves | `python scripts/ia/link_audit.py` — 0 broken, 0 redirected |
| Functional | User journeys | `python scripts/ia/e2e_journeys.py` — all pass |
| Functional | Form: valid, invalid, rate-limited, success after server confirmation | Playwright script against a local production build |
| Functional | Language switch, mobile menu (open, Escape, focus return), not-found page | Playwright, both locales |
| Content | No placeholders, no unsupported numbers, one H1, consistent founder name and company spelling | Crawl flags and a register cross-check |
| Responsive | 0 horizontal overflow at 320/375/390/430/768/1366/1440/1920 | `scripts/audit/live_crawl.py` before/after |
| SEO | Titles ≤ 65, descriptions 70–178, canonical, hreflang with `x-default`, sitemap valid, JSON-LD valid, no accidental noindex | Crawl plus a schema validator |
| Accessibility | Keyboard only, visible focus, contrast, labels, error announcements, reduced motion, target size | axe-core on 20 pages plus a manual keyboard pass |
| Performance | Cold-cache LCP, CLS, TTFB, transfer size on four page types, mobile and desktop | Playwright traces and Lighthouse; values recorded with method and date |

## 8. Release and rollback

- **Baseline:** production at `63112b2`. Record it with the existing release procedure (`scripts/ia/deploy_release.py`: local build, upload to a new release directory, switch the active directory, keep the previous one).
- **Before release:** the twelve checks in brief `23, including a live form test and an analytics check through the Umami MCP.
- **Rollback:** switch back to the previous release directory. Stages 2–7 contain no database migration and never rewrite the leads file, so rollback is a single directory switch.
- **Authorization:** deployment is requested in writing and performed only after the owner approves.

## 9. Items that need owner approval

| # | Item | Needed by |
|---|---|---|
| A1 | Decisions D1–D5 in `docs/brand-positioning.md` (founder copy, hiring pitch, third work card, visual identity, Phoenix count) | Before Stage 3 |
| A2 | Founder facts F-2 to F-8 and the portrait (F-9) | Before Stage 3 |
| A3 | Deliverability of the 40 solutions and the pillar "included / not included" lists (O-3) | Before Stage 4 |
| A4 | Consent checkbox requirement and the privacy text (O-4), based on jurisdiction | Before Stage 4 |
| A5 | `ProfessionalService` schema (O-2) | Before Stage 7 |
| A6 | Optional redirect `/work` → `/proof` | Before Stage 5 |
| A7 | New pages for The Gambler Trading Lab and for "Brain" | Before Stage 5 |
| A8 | Correcting or archiving the Phoenix repository; adding a licence to Phoenix and Smart Trader | Any time; external account |
| A9 | Persian copy review by a native reader | Each stage |
| A10 | Deployment | After Stage 8 |

## 10. Risks

| Risk | Effect | Mitigation |
|---|---|---|
| Persian review is the bottleneck | Stages slip or ship with unreviewed copy | Mark every new string "needs owner review"; keep the old string until approved |
| Shared tree is English only | New case studies have no Persian version | Add Persian summaries on `/fa/proof` |
| Retitling six articles | Temporary ranking movement | Keep slugs and canonicals; monitor in Search Console once access is verified |
| A pending decision blocks the homepage | Stage 3 stalls | Fallback copy defined in `docs/brand-positioning.md` `6 |
| Scope of Stage 7 is wide | Incomplete SEO cleanup | Fixed list of 51 titles, 18 descriptions, 10 sitemap entries; each is countable |
