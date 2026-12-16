# Stage 2 record — architecture and navigation

**STATUS: DONE on the branch (not deployed).** Branch `repositioning/master-brief-20261216`, 2026-12-16. Verified on a local production build; production was not touched.

## What changed

| Area | Change | Files |
|---|---|---|
| Pillar registry | Three service pillars, English and Persian, with audience, mapped solution areas, service-path keys, evidence ids, CTA and SEO fields | `src/content/service-pillars.ts` (new) |
| Navigation | Five groups / 26 links → four destinations (What We Do · Work · Insights · About) + the existing "Start a conversation" CTA; header, mobile sheet and footer read one model | `src/content/nav.ts`, `src/components/Header.tsx` |
| Mobile sheet | Every group keeps its hub link and lists its pages behind a native "More" disclosure (44 px target), so secondary pages stay reachable | `src/components/Header.tsx`, `src/app/header-v2.css` |
| Pillar pages | First version of `/services/ai-decision-intelligence`, `/services/product-strategy-and-transformation`, `/services/ai-product-engineering` (EN + FA) built from existing content: service paths, solution library, evidence registry | `src/app/[locale]/services/[pillar]/page.tsx`, `src/app/pillars.css`, `src/app/[locale]/layout.tsx` |
| Sitemap | Six new URLs with reciprocal alternates | `src/app/sitemap.ts`, `test/sitemap.test.ts` |
| 404 | Branded, localized 404 with a real 404 status and `noindex` for every unknown URL; bare unknown paths are rewritten (not redirected) into the locale tree | `src/app/[locale]/[...rest]/page.tsx`, `src/app/[locale]/not-found.tsx`, `src/middleware.ts`, `src/lib/root-level.ts`, `test/root-routes.test.ts` |

No URL was removed or changed. `/api/*`, `/admin/*` and the unlocalized tree behave as before.

## Verification (local production build, port 4317)

| Check | Result | Evidence |
|---|---|---|
| Typecheck · lint · unit tests | exit 0 · exit 0 · 198/198 | `npm run typecheck / lint / test` |
| Production build | exit 0 | `npm run build` |
| Desktop nav, EN and FA | 4 groups; 6 / 7 / 3 / 5 links per menu; Escape closes each; overflow 0 px | `docs/website-audit/raw/stage2-verify.json` |
| Mobile sheet | 32 links (8 before the fix); 4 disclosures; focus inside on open; Escape returns focus to the Menu button | same |
| Unknown URLs (6 forms incl. bare and Persian cookie) | HTTP 404, branded, correct language, `robots: noindex, nofollow` | same |
| `POST /api/lead` with invalid JSON | 400 `{"ok":false,"errors":{"form":"invalid_json"}}` | same |
| Shared and admin routes | all 200 | same |
| Pillar pages × 6 | 200; titles 34–45 characters; canonical + en/fa/x-default; 0 broken links; 0 overflow at 1366/390/320 | `docs/website-audit/raw/stage2-pillars.json` |
| Sitemap | 141 URLs (135 + 6) | `scripts/audit/stage2_pillars.py` |

Scripts: `scripts/audit/stage2_verify.py`, `scripts/audit/stage2_pillars.py`. Screenshots: `docs/website-audit/shots/stage2-*.png` (not visually reviewed: this model cannot read images).

## Defects found and fixed during the stage

1. An optional catch-all collided with `/[locale]` (build error) → required catch-all.
2. The 404 component read the locale from the address bar, so a Persian visitor on a bare unknown path saw an English heading inside a right-to-left page → it now reads the matched route's `locale` param.
3. Next adds `noindex` only to its own default 404 → declared on the catch-all page.
4. The mobile sheet had become hub-only (8 links) → disclosures restore all 32.
5. A guard test caught that `api` had been dropped from the root-level set, which would have rewritten `/api/lead` into the 404 route → restored; the test now fails if any root-level route is missing.
6. `Header.tsx` was accidentally truncated by a whole-file write built from a partial read → restored from the commit and re-edited with an anchored edit (final diff: 22 insertions, 7 deletions).
7. Name clash with the existing insights `PILLARS` → registry renamed `SERVICE_PILLARS`.

## Deviations from the plan

- Pillar pages were planned for Stage 4; a first version was pulled into Stage 2 so the new navigation never ships with dead links.
- Shared card/form/article components were not created speculatively; they will be built in Stages 3–6 with their first consumers.

## Carried forward

- AI Product Engineering is thin (327 words, no library links) until Bandpass, Credence and architecture content land (Stages 4–5).
- The mobile sheet's "Start here" shortcuts and the homepage still lead with tools (find a solution, get a pilot plan) → Stage 3.
- Footer identity title "AI Transformation Architect" conflicts with the terminology rule → owner question in Stage 4.
- Persian strings are machine-authored and marked "needs owner review" (plan A9).
