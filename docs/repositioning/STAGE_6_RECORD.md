# Stage 6 record — insights

**STATUS: DONE on the branch (not deployed).** 2026-12-16. Branch commit `68c24ac`.

## What changed

| Area | Change | Files |
|---|---|---|
| New article 3 | `21-marketplace-monetization-incremental-value` in English (~2,065 words) and Persian (~2,273 words), pillar `economics-value`, 12 anchored sources, inline SVG figure, 4 internal links per language | `content/insights/21-marketplace-monetization-incremental-value.md`, `content/insights/fa/21-…md` |
| Source ledger | 12 new entries (`hinterhuber-2004`, `amz-referral-fees`, `gplay-service-fees`, `apple-smb-program`, `etsy-payment-fees`, `stripe-pricing`, `upwork-connects`, `rochet-tirole-2003`, `parker-vanalstyne-2005`, `rochet-tirole-2006`, `armstrong-2006`, `spence-1975`); total 35 | `content/insights/sources.json` |
| Six-plus-one titles | 7 EN + 7 FA articles retitled to the decision-system vocabulary (04, 06, 09, 12, 16, 18, 20) | `content/insights/*.md`, `content/insights/fa/*.md` |
| OG pipeline | OG title map updated; regenerated OG source SVGs and 13 rendered PNGs; article 21 OG PNGs added; article 21 entries in both hero generators | `captures-v5/og-titles.json`, `captures-v5/og-src*/`, `public/og/insights/`, `scripts/insights-heroes*.mjs` |
| Hero SVGs | all 40 insight hero SVGs regenerated: the committed set still carried the pre-positioning mauve palette while the generator already used the current tokens (`#69deb9`, `#0a0d12`, `#8fa3b8`) | `public/insights/heroes/**` |
| Validator | exact-count guards became floors: EN ≥ 20, FA ≥ 20, each pillar ≥ 4 | `scripts/insights-validate.mjs` |
| Dictionaries | 'AI-Native Enterprise', '10 Books on AI-Native Business & Engineering', 'AI Transformation Partnership' replaced with decision-system wording in EN + FA | `src/content/i18n/en.ts`, `fa.ts` |
| Tooling | external reference link checker added | `scripts/audit/reference_check.py` (new) |
| Tests | Persian heading-fragment test updated from 20 to 21 articles | `test/insights-heading-labels.test.ts` |

## Verification

| Check | Result |
|---|---|
| Content validator | `ALL PASS — 21 EN + 21 FA articles, 35 sources, transformation-strategy:4 economics-value:5 ai-native-operations:4 trust-governance:4 applied-industry:4` |
| Typecheck | exit 0 |
| Unit tests | 217 tests, 217 pass, 0 fail |
| Reference check | 263 references: 129 × 200, 89 × 403 (bot protection), 45 × connection reset, 0 × 404 |
| OG pipeline | article 21 EN and FA PNGs rendered; the FA 04 PNG was byte-identical to HEAD because HEAD's PNG was already rendered from the retitled source — confirmed by deleting and re-rendering it to the same hash |

## Why the validator guards were relaxed

`published.length !== 20` and `n !== 4` per pillar made any article addition a validator failure, even though the plan explicitly adds one article (Stage 6, brief 11.3). The floors preserve the intent (no accidental deletion, no empty pillar) without blocking the planned growth.

## Known gaps carried forward

- All new Persian text is machine-authored and needs native review (plan A9). See `docs/repositioning/STAGE_6_ARTICLE_REVIEW.md`.
- 89 external references and 45 network resets could not be machine-verified from this host; none returned 404.
- The visual review of the rendered OG cards and figures was not performed: the model available in this session declares no image input (`read_image` refuses). Text-level verification was done against the SVG sources and PNG hashes instead.
- Insight pillar display names (`AI Transformation & Strategy`, `AI-Native Product & Operating Models` in `src/content/insights/index.ts`) were left unchanged by this stage; they are navigation labels, not article claims.