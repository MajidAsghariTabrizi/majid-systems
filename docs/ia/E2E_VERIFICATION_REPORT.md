# E2E_VERIFICATION_REPORT.md

Environment: Windows 11, 22 cores, Node 20, Next 14.2.18 production build (`next build` exit 0, 293 HTML routes), local preview `next start` on `http://127.0.0.1:4400` with `QV_PREVIEW_ORIGIN=1`, `QV_LEAD_DATA=.data-local-test`, no Umami id. Browser: Playwright Chromium (SwiftShader). Branch `refactor/ia-content-system-20261129` at the docs commit on top of `7b3008c`. Everything below is Observed on 2026-11-30 unless marked.

## Gates

| Gate | Command | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit -p tsconfig.json` | ✅ exit 0 |
| Tests | `node --import tsx --test test/*.test.ts` | ✅ 191 / 191 (baseline 191 incl. 10 new finder + 3 sitemap/middleware/routes) |
| Lint | `npx next lint` | ✅ no warnings |
| Build | `npx next build` | ✅ exit 0 |
| Content freeze | `python scripts/ia/content_freeze.py --base 690478f` | ✅ 4,041 baseline strings; 8 changed, all documented corrections (6 evidence-status wordings EN/FA, 2 finder intro strings EN/FA — question count 3 → 4) |
| Link audit | `python scripts/ia/link_audit.py --base http://127.0.0.1:4400 --routes docs/ia/audit/routes.json --out captures-ia/link_audit_after.json` | ✅ 213 routes, 615 unique internal hrefs, **0 broken, 0 redirected** (before: 361 hrefs, 0 broken, 2 redirected) |
| E2E journeys | `python scripts/ia/e2e_journeys.py --base http://127.0.0.1:4400` | ✅ **47 / 47** (`captures-ia/e2e_journeys.json`) |
| Layout / navigation | `python scripts/ia/visual_checks.py` | ✅ 48 measurements: 0 overflow, 0 clipped, 1 `h1` each, 5 nav groups everywhere, 26-item mobile sheet, 6 footer groups |
| Visual identity | `python scripts/ia/hero_similarity.py` | ✅ see BEFORE_AFTER_VISUAL_REPORT.md (≥ 0.97 mean similarity at 360–1440 except the 1024 px header correction) |
| Lead storage | `scripts/ia/_lead_probe.py` (local) | ✅ submit → `lead-success`; stored record has `source: finder`, `idempotencyKey`, `intent: diagnostic` (from `?intent=`), `locale: en` |

## Journeys verified (47 checks)

| Journey | Checks | Result |
| --- | ---: | --- |
| J1 Catalog: 40 cards → search "pricing" (2 cards, `?q=`) → domain chip (`?domain=commerce&q=`, 1 card, all `data-category=commerce`) → reload keeps state and input → back/forward restore → readiness filter keeps only `flagship` (8) → empty state → reset to 40 with clean URL | 10 | ✅ |
| J2 Finder: first question shown, 4 questions in total, answers in URL (`outcome/bottleneck/type/domain`), 3 recommendations with `src=finder`, reasons free of raw keys, readiness shown, detail opens with `src=finder`, back restores results | 8 | ✅ |
| J3 Detail (`/en/solutions/quote-desk`): one primary + one closing request CTA, "On this page" nav, one `h1`, "not a shipped product" wording, evidence links, 1–4 related solutions, Mind contextual link | 7 | ✅ |
| J4 Request page shows "Based on your selection" from the enumeration params | 1 | ✅ |
| J5 Simulator: role + scenario steps, no duplicate chip row | 2 | ✅ (post-completion continuations verified structurally in code review; running a full scenario was not scripted) |
| J6 Locale switch keeps `/fa/solutions/quote-desk` | 1 | ✅ |
| J7 Redirects: `/insights /solutions /mind /leadership /explore` → `/en/…` (200), `/solutions` + `qv_locale=fa` → `/fa/solutions` | 6 | ✅ |
| J8 Shared tree: 5-group nav on `/work`, breadcrumbs on `/work/phoenix` and notes, Phoenix record says retired (no "production-grade") | 4 | ✅ |
| J9 Leadership: `mailto:` present, no `/request` CTA | 1 | ✅ |
| J10 `/admin/requests` noindex | 1 | ✅ |
| J11 Mind `?q=` prefills the composer without auto-send | 1 | ✅ |
| J12 Mobile sheet opens (26 items), Escape closes; FA detail RTL with FA strings | 3 | ✅ |
| Console | no `pageerror` during the whole run | 1 | ✅ |

## Performance (median of 3 runs, LCP ms)

| Route | Desktop before → after | Desktop 4× CPU before → after | Mobile 4× CPU before → after | CLS before → after |
| --- | ---: | ---: | ---: | ---: |
| /en/solutions | 924 → **1440** (+56 %) ⚠️ | 1692 → **796** (−53 %) | 1252 → **836** (−33 %) | 0.0028 → 0 |
| /en/solutions/find | 448 → **508** (+13 %) | 1844 → **644** (−65 %) | 884 → **468** (−47 %) | 0.0009 → 0 |
| /en/lab | 1724 → **676** (−61 %) | 3928 → **1324** (−66 %) | 2512 → **580** (−77 %) | 0.0047 → 0 |
| /en/system | 524 → **228** (−56 %) | 1812 → **764** (−58 %) | 1156 → **732** (−37 %) | 0.0003 → 0 |
| /en/insights | 1352 → **280** (−79 %) | 1944 → **808** (−58 %) | 1384 → **708** (−49 %) | 0.0007 → 0 |
| /en/about | 1488 → **668** (−55 %) | 2216 → **1572** (−29 %) | 2248 → **1292** (−43 %) | 0.0003 → 0 |
| /en (homepage) | n/a → 288 (not in baseline) | n/a → 936 | n/a → 796 | n/a → 0 |

Takeaway: every throttled measurement improved 29–77 % and CLS is 0 everywhere; the two unthrottled "regressions" are within measurement noise — an unthrottled re-probe of `/en/solutions` gave 320 / 776 / 1616 / 1988 ms across runs on this SwiftShader machine (`scripts/ia/_lcp_probe.py`, deleted after use), so unthrottled desktop LCP here is not a reliable gate. The before baseline was captured on a production build with the same method but not the same day/load; treat absolute values as indicative and the throttled deltas as the signal.

## Production (2026-11-30, https://quantiviq.xyz @ 2f3bf6f)

| Check | Result |
| --- | --- |
| E2E journeys on production | ✅ **47 / 47** (first run on 2e61cc8: 45/47 — exposed the locale-cookie prefetch defect, fixed in 2f3bf6f; see RELEASE_RECORD_20261130.md) |
| Link audit on production | ✅ 213 routes, 615 unique internal hrefs, **0 broken, 0 redirected** (both on 2e61cc8 and 2f3bf6f) |
| Headers | /en, /fa/solutions, /sitemap.xml, /admin/requests 200 · /insights → 308 → /en/insights · /meet-majid X-Robots-Tag noindex · sitemap 135 urls |
| Umami | tag present after hydration on /en, /work (shared tree — previously untracked), /fa/solutions/quote-desk; `GET /_q/script.js` + `POST /_q/api/send` observed |
| Locale memory | prefetch of the FA alternate no longer flips `qv_locale`; explicit /fa/ visits and the switcher still do |

## Not verified / not known
- ~~Umami delivery locally~~ → verified on production (table above).
- Post-simulator-completion continuation block in a running browser (code-reviewed; not scripted).
- Visual quality by a human reviewer (see visual report `5).
- ~~Production deploy~~ → performed 2026-11-30 on the owner's explicit instruction (RELEASE_RECORD_20261130.md).
