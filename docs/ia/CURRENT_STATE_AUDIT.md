# CURRENT_STATE_AUDIT.md — ground truth before the IA refactor

Baseline: branch `refactor/ia-content-system-20261129` from `main` 690478f (= production build of e03f500). Live crawl of 213 routes on the production build (`captures-ia/link_audit_before.json`), three parallel source audits (`audit/_audit_shell.md` 442 lines, `audit/_audit_content.md` 265 lines, `audit/_audit_platform.md` 534 lines), BEFORE screenshots of 25 routes × 5 viewports (`captures-ia/shots/before`), perf baseline (`scripts/ia/_perf_before.json`). All numbers Observed on 2026-11-30.

## Headlines

1. 🔴 **The site is three shells in one domain.** Three root layouts with no `app/layout.tsx`: `[locale]` (EN/FA, 190 routes), `(shared)` builder tree (`/profile /work /notes /journey /resume /engineering /open-source`, 21 routes) and `(exec)`. The builder tree renders a different header (Work · Notes · Engineering · Profile), a different footer, no analytics, no JSON-LD, and its "Profile" dropdown is broken (filters `NAV` for entries that are not there). The homepage used a fourth desktop nav (Architecture · Simulator · Insights · About) that the mobile sheet never showed.
2. 🔴 **Navigation contradicts the product model.** "Approach" opens System/Method/Explore; "Services" is a top-level item; "Evidence" contains Proof/Lab/Work; "Insights" group repeats its own label as the first item; Mind (a utility) sits under About. ~40 header/footer strings bypass the dictionaries. FA "شواهد ▸ شواهد" duplicates the group label.
3. 🔴 **The homepage is five competing presentations** of one operating model: hero mini-simulator + hero tree + full tree + SystemFlow + embedded full simulator + "intelligence" list, and it has **no business entry point**: no domain selection, no curated solutions, no evidence, no founder, and two closing CTA clusters.
4. ⚠️ **Solutions = marketing cards, not a catalog.** 40 solutions in 6 domains (8 `flagship` = documented delivery path, 32 `scoping` = discovery first) with no URL state (filters die on refresh/back), no readiness filter, no search synonyms, no related items. Finder: raw internal ids shown as "why this matches" for 33 of 41 bottlenecks (`finderMatch` looks labels up without an outcome), Commerce Intelligence unreachable (not a scoring dimension), no URL state, no context carried to the request.
5. ⚠️ **Solution detail renders duplicated deliverables/inputs twice and three identical CTAs**; "documented delivery path" is a label, not a field; no section navigation; no evidence section.
6. ⚠️ **Evidence is spread over Proof, Work, Builder Profile, Lab and Engineering with contradictory current-state copy** (Phoenix `retired 2026-09-17` in registries but present-tense "production-ready" in open-source, GitHub fallback, project body and five notes; Agent Runtime PRODUCTION/OWNER-ATTESTED on /proof vs "builder-attested" on the homepage; Router/UEA dates conflict between projects.ts and journey.ts).
7. ⚠️ **Operating-model vocabulary is maintained in copies**: 8 OS layers in `quantiviq.ts` AND `i18n`; 7-step method in both; three "stage" lists (7 method steps, 3-stage engagement on solution pages, 3-stage on services); Company Brain / Agent Runtime / Authority / Workflow / Governance defined twice with different wording. `quantiviq.ts` is a shadow copy (4 importers); `home-guide.ts`, `FeaturedSolutions`, `HomeStartGuide`, `ROOT_NAV*` are dead code.
8. ⚠️ **Engagement**: the general contact form has no idempotency key and drops the finder's `src=finder` attribution; leadership contact is a `mailto:` with no event; no failure events on contact; no "engagement start".
9. ⚠️ **Analytics**: 17 allowlisted events, 16 fired, 1 dead; Umami is not mounted in the `(shared)` layout (21 pages untracked); 7 of 12 journey signals missing (domain select, search/filter, finder recommendation click, simulator complete, contextual Mind entry, engagement start, leadership intent).
10. ⚠️ **SEO/shell hygiene**: `/admin/requests` indexable with canonical = home; sitemap lacks FA entries for 14 core pages and `/leadership` in both locales; `/insights /solutions /mind /leadership /explore` without locale prefix 404 while 8 sibling legacy roots 308; language switcher drops deep routes; `--max-wide` defined twice (1280 vs 1360).

## Baseline measurements (before)

| Measure | Value | Source |
| --- | ---: | --- |
| Public routes (excl. noindex `/request` pages) | 213 (190 localized + 21 shared + `/meet-majid` + `/admin/requests`) | `audit/_audit_shell.md` |
| Unique internal hrefs / broken / redirected | 361 / **0** / 2 (`/`→`/en`, `/contact`→`/en/contact`) | `link_audit_before.json` |
| Solutions / domains / documented delivery path | 40 / 6 / 8 | `audit/_audit_content.md` |
| Articles EN+FA / books / notes / pillars | 40 / 20 (10×2) / 10 / 5 | `audit/_audit_content.md` |
| Header/footer hard-coded strings (bypassing dictionaries) | ~40 | `audit/_audit_shell.md` |
| Distinct definitions of the 8 OS layers / 7 method steps | 2 / 2 (+3 stage lists) | `audit/_audit_content.md` D1–D3 |
| Analytics events allowlisted / fired / dead | 17 / 16 / 1 | `audit/_audit_platform.md` |
| Tests | 19 files, 156–167 cases (node --test) | `audit/_audit_platform.md` |
| LCP @4× CPU (desktop) — /en/solutions 1.69 s · /en/solutions/find 1.84 s · /en/lab **3.93 s** · /en/system 1.81 s · /en/insights 1.94 s · /en/about 2.22 s | `scripts/ia/_perf_before.json` |
| LCP desktop (no throttle) — /en/solutions 0.92 s · find 0.45 s · lab 1.72 s · system 0.52 s · insights 1.35 s · about 1.49 s | same |

## What is already right (keep)

- Typed bilingual content layer (`src/content`) with registries for solutions, projects, insights, knowledge, lab, simulator, journey; `node --test` content-integrity suite; `scripts/_content_baseline.py` content-freeze gate.
- Design system (`src/app/design-system`) with tokens; hero scene; simulator engine (one reducer) and Living Organization tree.
- Honest evidence primitives (`PRIMITIVES` with `statusKind`), Smart Trader honesty note, noindex on `/meet-majid`, `/api/lead` validation and admin inbox, Mind source attribution.

## Route inventory

`ROUTE_INVENTORY.csv` (213 rows: route, locale, page type, audience, purpose, primary CTA, entities, dependencies, duplication, entry/exit points, decision). Generated by `scripts/ia/route_inventory.py`.
