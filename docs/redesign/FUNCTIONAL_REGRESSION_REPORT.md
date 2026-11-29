# Functional regression report

Build under test: production build (`next build` + `next start`, `QV_PREVIEW_ORIGIN=1`, analytics ID unset) of branch `redesign/quantiviq-living-system-20261129`, isolated on `127.0.0.1:4312`. Baseline for comparison: production build of `af1eefe` on `127.0.0.1:4302`. All numbers Observed on 2026-11-29.

## Headlines

1. ✅ **246 page-loads (41 key routes × 6 viewports): 0 non-200, 0 horizontal overflow, 0 console/page errors, 0 failed requests.** Unit tests 167/167. `next build` exit 0.
2. ✅ All four API contracts and the simulator engine are untouched (no file under `src/app/api`, `src/components/sim*` or the scenario modules changed); simulator interaction re-verified on the production build (role chip click → `aria-pressed` `false,true,false,false,true,…`, `.on` moved to index 1).
3. 🔁 One production-only defect was found and fixed during this pass: on a non-production origin, Next's RSC prefetch of the brand link (`/?_rsc=…`) was redirected to `https://quantiviq.xyz/en` by the middleware's canonical-origin rule → 60 CORS console errors across the shared routes. Fix: env-gated `QV_PREVIEW_ORIGIN=1` (default unchanged) → re-swept: 0 errors.

## Sweep matrix

| Check | Baseline (dev, earlier) | Redesign dev | Redesign production (final) |
| --- | ---: | ---: | ---: |
| Page loads | — | 246 | 246 |
| Non-200 | — | 0 | **0** |
| Horizontal overflow (scrollWidth > viewport) | 0 on /en/explore, /en/lab @360 | 2 (explore +22 px, lab +17 px @360 — chip nowrap) → fixed | **0** |
| Console / page errors | — | 0 | **0** (60 CORS errors before the middleware opt-in → fixed) |
| Failed requests (≥ 400) | — | 0 | **0** |
| CLS > 0.1 on any key route | contact (pre-existing) | contact | contact only (pre-existing, see performance report) |
| Unit tests `node --import tsx --test test/*.test.ts` | 167 pass | — | **167 pass** |

Routes in the sweep (41): /en, /fa, /en/about, /fa/about, /en/contact, /fa/contact, /en/explore, /fa/explore, /en/insights, /fa/insights, /en/insights/books, /en/lab, /fa/lab, /en/mind, /fa/mind, /en/proof, /en/system, /en/solutions (+3 solution pages), 8 insight articles (+FA), /journey, /work, /notes, /profile, /resume, /engineering, /open-source, /meet-majid, /en/insights/author, /en/insights/topics/* (5). Viewports: 1920×1080, 1440×900, 1280×800, 768×1024, 390×844, 360×800. Each page: load, network idle, full scroll-through, back to top, then measurements.

## Contracts preserved (Observed)

| Contract | Evidence |
| --- | --- |
| `/api/lead`, `/api/public-mind/chat`, `/api/admin/requests`, `/api/lab/status` | no file under `src/app/api` changed (`git status`); 0 failed requests in the sweep |
| Simulator engine, 4 scenarios, option values | engine modules untouched; CSS-only `--sq-*` rebind; interaction check above |
| qEvent names + params | `src/lib/analytics.ts` unchanged (hash identical in the content gate's static set) |
| SEO: titles, canonical, hreflang, OG, JSON-LD, sitemap, robots, feeds | content gate: `title, description, canonical, robots, hreflang, metas, jsonld` identical on 213/213 routes |
| Locale cookie, `/` → `307 /en` | Observed `307 location=/en` (dev) and request-origin (preview); production default path unchanged (canonical origin) |
| `X-Robots-Tag: noindex` on `/meet-majid` | `robots` field identical in the gate |
| URLs and redirects | 0 non-200 on all 213 public routes in the content capture |

## Content freeze (summary — full detail in `CONTENT_INTEGRITY_REPORT.md`)

205/213 routes byte-identical in every captured field; the other 8 differ only in build-time GitHub data (stars / pushed dates on `/open-source`, `/profile`, `/work`, 3 `/work/*` pages — fetched from `api.github.com` at build time, `src/content/github.ts`) and React `useId` suffixes (`:R4kjrkva:` → `:R4jjrkva:`, generated ids on the home inspectors). During this pass three real deviations were found and reverted: CSS upper-casing of existing copy, three homepage elements that the previous build hid (header CTA, Mind dock, loop-return line), and a lost line break before "Inspect this layer".

## Not known

- Real-device behaviour (iOS Safari, Android Chrome) — only headless Chromium was available.
- The GitHub star counts in the redesign build reflect the API state at build time (one repo's "★ 7" was absent, probably rate-limited); a production build with a token would restore it.
