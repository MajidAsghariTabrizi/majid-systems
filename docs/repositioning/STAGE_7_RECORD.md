# Stage 7 — SEO, metadata and crawl verification

Date: 2026-12-16 · Branch: `repositioning/master-brief-20261216` · Worktree: `D:\PycharmProjects\github-work\majid-systems-repositioning`
Scope: every indexable URL of the repositioned site (169 pages, EN + FA) must have a compliant
`<title>`, meta description, canonical, hreflang set, Open Graph image, single `<h1>` and JSON-LD,
with zero broken internal links and no dead routes. Nothing in this stage is a claim about ranking:
it is a conformance + integrity pass over the rendered HTML.

Tool: `scripts/audit/crawl_verify.py` — sitemap-driven, head-scoped parser, browser pass optional
(`--fast` skips it). Raw evidence in `docs/repositioning/raw/crawl-stage7*.json`.

## Baseline → final (same crawler, same rules)

| Check | `crawl-stage7a` (first pass) | `crawl-stage7d` (after content fixes) | `crawl-stage7f` (exit) | `crawl-stage8c` (final, with browser pass) |
|---|---|---|---|---|
| pages checked | 179 | 169 | 169 | 169 |
| non-200 | 10 | 0 | 0 | 0 |
| titles > 65 chars | 55 | 42 | 0 | 0 |
| descriptions out of range | 13 | 10 | 0 | 0 |
| alternates without x-default | 98 | 2 | 0 | 0 |
| hreflang not reciprocal | 0 | 0 | 0 | 0 |
| missing canonical | 0 | 0 | 0 | 0 |
| missing og:image | 0 | 10 | 0 | 0 |
| h1 != 1 | 0 | 0 | 0 | 0 |
| missing JSON-LD | 0 | 0 | 0 | 0 |
| broken internal links (424 checked) | 0 | 0 | 0 | 0 |

The page count drops from 179 to 169 because the nine legacy root URLs (`/services`,
`/about`, …) answer **308 to the absolute production URL** — off-origin redirects, not local
defects. The crawler originally counted them as non-200; it now classifies them as
`redirected_off_origin` and excludes them from the per-page content checks.

## What was actually wrong, and the fix

| Finding | Cause | Fix |
|---|---|---|
| 55 titles over 65 chars | `meta.*.title` templates in `src/content/i18n/en.ts` and `fa.ts` appended the brand and the page name; the layout template then appended the brand again | titles rewritten to a single ≤ 53-char pair (page — brand) so the template can add the suffix |
| 10 descriptions out of range (mostly 206–215 chars) | long hand-written descriptions in `en.ts` | trimmed to 150–160 chars; the home description was also still the pre-repositioning "AI-native organization design" line |
| 98 alternates without x-default | `languages` maps built per page without `x-default` | `socialMeta()` in `src/lib/social.ts` now emits `x-default` for each page's pair |
| 10 pages with no og:image | `/notes/*` built its own `openGraph` block without `images` | `src/app/(shared)/notes/[slug]/page.tsx` uses `socialMeta()`; the default `/og/quantiviq-og.png` applies |
| Article titles > 65 | `seo_title` frontmatter in 9 files | shortened in `content/insights/NN-*.md` (8 EN) and `content/insights/fa/11-*.md` |
| Book detail titles > 65 | title composed as "`title — author`" then template suffix | title formula in `src/app/[locale]/insights/books/[slug]/page.tsx` caps at 53 chars, drops the author before truncating, and only then ellipsizes |
| /work/credence description 188 chars | `repoDescription` in `src/content/open-source-projects.ts` | rewritten to 172 chars with the same substance |
| /en/lab title 79 + description 206 | the page reads `dict(l).meta.lab` (aggregate in `src/content/i18n/en.ts`), not `src/content/lab/en.ts`; the first edit hit the wrong object | `meta.lab` in `en.ts` set to "AI Decision Intelligence Lab — Measured Honesty" + a 174-char description; FA equivalents verified unchanged |
| /en/profile missing title + OG | page had no metadata export | added in `src/app/(shared)/profile/page.tsx` |

Two crawler corrections were also made, because a check that lies is worse than a check that fails:

* `xd` (alternates without x-default) counted off-origin pages — both the off-origin flag and the x-default filter now apply.
* the title parser was head-scoped so it reads the rendered `<title>`, not a JSON-LD string.

## Exit criteria

* `crawl-stage7f.json`: **0** in all eleven content checks over 169 pages, 424 internal links.
* `crawl-stage8c.json`: same zeros, plus the browser pass (`browser_overflow 0`, `browser_without_tracker 0`, `browser_errors 0`).
* `npm test`: 217/217 pass · `scripts/insights-validate.mjs`: 21 EN + 21 FA articles, 35 sources, ALL PASS.

## Known and deliberate

* `/en/solutions/<slug>/request` is `robots: { index: false, follow: false }` and has no hreflang — intentional, it is a per-solution request page, not an indexable page. It is **not** a crawler gap.
* Legacy root routes 308 to `https://quantiviq.xyz/...`. They are off-origin by design; the crawler records them as `redirected_off_origin` and does not fetch them. Verified read-only, not changed.
* Old-positioning strings remain only where the owner asked to keep them (see `STAGE_4_RECORD.md`, `STAGE_5_RECORD.md`); none of them is in a `<title>`, description, `<h1>` or Open Graph field.

Not known: whether search engines have recrawled any of the changed titles/descriptions — that
requires Search Console access this session does not have.
