# IMPLEMENTATION_CHANGELOG.md

Branch `refactor/ia-content-system-20261129` (from `main` 690478f). Visual identity untouched: no new dependencies, no new UI library, no changes to tokens, fonts, colors, hero scene, simulator engine visuals, or component styling beyond the listed token-based additions.

## Commit 1 — `0bcefe5` shell, model, homepage, shared tree, SEO, analytics, docs

| Area | File | Change |
| --- | --- | --- |
| Navigation model | `src/content/nav.ts` (new) | One bilingual model: 5 groups (Solutions · Approach · Evidence · Knowledge · About), 26 destinations + 6 `/solutions?domain=` deep links with a "by business area" sub-label; `primaryNav(locale)`, `isActivePath` (exact hubs), `activeGroup` (details → owning group) |
| Header | `src/components/Header.tsx` | Groups from `primaryNav(locale ?? 'en')` (same model in the locale layouts and the shared builder tree); home-only desktop variant removed; `Primary - builder` aria-label unified; brand link in builder mode → `/en`; dropdown renders sub-labels + EN badge (FA only) |
| Footer | `src/components/Footer.tsx`, `Footer.module.css` | Data-driven from the same model (+ Elsewhere: GitHub, LinkedIn); grid `auto-fit minmax(130px)` for 6 columns |
| Content model | `src/content/model/index.ts` (new) | `SolutionView` (readiness + labels + hint), `solutionsByDomain`, `curatedSolutions` (documented path, one per domain), `relatedSolutions` (domain + shared tags, deterministic), `systemLayers/methodSteps` (dictionaries = canonical), `OPERATING_MODEL_VIEWS`, `EVIDENCE` registry (8 items: lifecycle × verification × scope, dates), `evidenceForSolution`, `curatedEvidence`, `INTENT_ROUTE` |
| Homepage | `src/app/[locale]/page.tsx` | 8 sections: hero → `#entry` (6 domain cards with solution counts + finder card) → `#solutions` (5 curated) → `#how` (SystemFlow + authority aside + Living Organization / System cards) → `#evidence` (registry items with status chips) → `#method` (7-step strip) → `#founder` → closing (contact + Mind). New strings `ia` EN/FA (one block) |
| Hero CTAs | `src/components/living/LivingSimulator.tsx`, `LivingAnatomy.tsx` | Primary = Find your solution (→ `/solutions/find`); secondary = Explore the Simulator (dialog kept); hero tree "Explore this layer" → `/system` |
| Method | `src/app/[locale]/method/page.tsx` | Receives the homepage "intelligence" block (What the work teaches should stay) verbatim |
| Styles | `design-system/home.css` (+~50 lines), `design-system/components.css` (+3) | Token-based rules for `.lo-entry-*, .lo-continue-*, .lo-evidence-*, .lo-status/.lo-verify, .lo-method-strip, .lo-founder-links, .nv-group-label`; responsive 4/3/2 columns, 7/4/2/1 steps |
| Shared tree | `src/app/(shared)/layout.tsx`, `not-found.tsx`, `profile/page.tsx`, `work/[slug]`, `notes/[slug]`, `admin/requests/layout.tsx` (new), `src/components/Breadcrumbs.tsx` (new) | Umami + JSON-LD mounted; `lang=en` kept; `/admin/requests` noindex + no canonical; profile/not-found links → `/en…`; breadcrumbs on work and notes; Phoenix notes get a dated editor note |
| Leadership | `src/app/[locale]/leadership/page.tsx`, `LeadershipContactLink.tsx` (new) | `leadership_contact_intent` on email/LinkedIn; copy unchanged |
| Simulator | `src/components/explore/ExploreExperience.tsx`, `OrgSimulator.tsx` | `hideSignalPicker` (one scenario state), `simulator_lens`, `simulator_complete` (once per run), evidence `source_open`, post-completion continuations (Mind question, related business area) |
| Mind context | `src/components/mind/context.ts` (new) | `mindAskHref(locale, curatedQuestion)`, `trackMindContextEntry(type, id, surface)` |
| Contact | `src/components/LeadForm.tsx` | Per-mount `idempotencyKey`, `source` from `?src=` (sanitized), `contact_start` (once/session), `contact_submit_failure` {reason} on validation / 429 / server / network / idempotency conflict |
| Analytics | `src/lib/analytics.ts` | Allowlist +11 events (`ANALYTICS_EVENT_CONTRACT.md`) |
| SEO | `src/app/sitemap.ts`, `robots.ts`, `src/middleware.ts` | FA `<url>` entries with en/fa/x-default alternates for 14 core pages, `/en|fa/leadership`; disallow `/admin/requests`, `/api/admin/requests`; `LOCALE_HUBS` 308 for `/insights /solutions /mind /leadership /explore` (`preferredLocale` cookie rule) |
| Evidence copy | `src/content/{openSource,github,projects,journey,quantiviq}.ts`, `i18n/{en,fa}.ts` | Phoenix descriptions → retired (2026-09-17), topic `production-ready` removed, journey kind `PRODUCTION` → `NEGATIVE RESULT`; Agent Runtime status `PRODUCTION` → `BUILDER-ATTESTED` (Latin code in both locales per test); `meta.proof` and leadership chip wording aligned (EN+FA) |
| Tests | `test/sitemap.test.ts`, `test/middleware.test.ts`, `test/routes.test.ts` (new) | Sitemap/robots/middleware/locale-switch regression |
| Docs | `docs/ia/*`, `scripts/ia/route_inventory.py` | Audit, target IA, journeys, entity model, evidence audit, analytics contract, route inventory, migration matrix, redirect map |

## Commit 2 — `dca0057` solutions catalog, finder, detail template

| Area | Change |
| --- | --- |
| `SolutionsBrowser.tsx` / `[locale]/solutions/page.tsx` | URL state `?domain&q&readiness` (`replaceState` + `popstate`), search over title/one-liner/problem/capabilities/bottleneck labels, readiness filter, result count, empty state + reset; `solution_domain_select`, `solution_search` (count only, debounced), `solution_filter` |
| `SolutionFinder.tsx` / `content/solutions/index.ts` | Fit reasons from `BOTTLENECK_LABELS` (raw-key bug fixed), optional 4th question "business area" (+2 → Commerce Intelligence reachable), URL state with `popstate`, readiness + prerequisites per recommendation, `solution_finder_start_step`, `solution_finder_recommendation_click`, context to detail (`src=finder`) and request (`src, outcome, bottleneck, type, domain`); intro copy updated to the new question count (EN+FA) |
| `[slug]/page.tsx` + `SolutionDetailClient.tsx` (new) | One source for deliverables/inputs; one primary CTA + one closing block (request / discuss first); sticky "On this page" nav (desktop, ≥4 sections); section order per template; readiness banner with "not a shipped product" wording; evidence (`evidenceForSolution`) and related solutions (`relatedSolutions`); `solution_view` once/session on mount; "Ask about this workflow" Mind link |
| `[slug]/request/page.tsx` + `SolutionRequestForm.tsx` | "Based on your selection" context line from enumeration params; context appended to the message only on explicit submit |
| `solutions.css` | +46 token-based lines (section nav, fit card, empty state) |
| `test/solutions-finder.test.ts` (new, 10 cases) | Commerce reachable through the area answer; no raw keys in reasons; URL-state parse/serialize; `relatedSolutions` deterministic and excludes self |

## Commits 4–5 — `e6a5f22` verification set · `b3bc7da` `/profile` JSON-LD follow-up

- `E2E_VERIFICATION_REPORT.md` (47/47 journeys, link audit 615 hrefs / 0 broken / 0 redirects, perf deltas), `BEFORE_AFTER_VISUAL_REPORT.md`, audit evidence under `docs/ia/audit/`, re-runnable checks in `scripts/ia/`.
- `projects.ts` Phoenix description retired wording; `/journey` logo + CTA links absolute (`/en`, `/en/contact`) — removes the last two redirect hops.
- `(shared)/profile/page.tsx`: the page's own `HomeJsonLd` (Person + "Majid Asghari — Portfolio" WebSite) removed — the shared layout now emits the canonical Organization + founder graph, so `/profile` no longer carries a competing WebSite entity and a second Person node.

## Commit 6 — platform-audit follow-ups

- `.gitignore`: `.data-tmp-*.json` (Umami/nginx exports with visitor attributes that sat untracked at the repo root), `__pycache__/`, `*.pyc` — `git add -A` can no longer leak them.
- `SolutionRequestForm.tsx`: server field error `invalid_email` is now mapped to the localized email message (the client only checked `invalid`, so a rejected email showed the generic failure).
- Simulator honesty: the scripted engine timeline caption `AUTHORITY GRANTED — the gate opens.` → `AUTHORITY DECISION — the approved path is shown.` (EN + FA) — the animation depicts the approved path while the wrapper's Approve / Reject / Evidence choice changes the outcome log; the caption now says so instead of implying the visitor's rejection was overridden.

## Deferred / out of scope (documented, not done)

**Security / platform hardening flagged by the platform audit (not IA; owner decision):** Mind gateway — `hourly_request_limit` defined but not enforced in `mind_service.py`, client-chosen session ids reset quotas (only the daily USD budget is a hard guard), gateway comment claims an IP-hash header that is not implemented, 17 env vars undocumented (`.env.example` lists 2); `/api/lead` GET health probe exposes notify channel + outbox depth; `ipHash` is 32-bit (reversible); `listLeads()` has no try/catch. **Repo hygiene:** ~60 tracked scratch `scripts/_*.py` + tracked `.pyc`, no CI config. **Simulator/Mind depth:** wrapper gate choice does not branch the engine timeline (see commit 6), `OrgTransform.tsx` (566 lines) dead, hard-coded English aria strings / latency units in `OrgSimulator.tsx` on FA pages, Mind panel has no page-context scope (`?book=` emitted but never read), dead duplicate `renderInline`.
- `quantiviq.ts` shadow copy remains for its 4 legacy importers (new code reads layers/steps through the model).
- Dead code (`home-guide.ts`, `FeaturedSolutions`, `HomeStartGuide`, `ROOT_NAV*`) not deleted in this branch — importers verified none, removal proposed as a follow-up PR to keep this diff reviewable.
- `/smart-trader/*` (nginx static) and the Mind upstream untouched.
- `SolutionCard` still used by the catalog/finder; homepage curated cards use server markup (no client JS).
- Shell-audit leftovers (pre-existing, not IA): `--max-wide` defined twice (globals.css 1280 vs tokens.css 1360 — a container-width change would alter the visual layout, so left alone); `/notes/[slug]` has no OG image/Twitter card; solution Service JSON-LD uses EN text on FA pages; robots lists `/api/internal/` (no such route); `HomeJsonLd` export and `NAV` in `content/shared.ts` are now unused.
