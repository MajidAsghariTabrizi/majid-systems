# Stage 3 record — homepage

**STATUS: DONE on the branch (not deployed).** 2026-12-16. Verified on a local production build.

## What changed

The homepage now answers a buyer's questions in order: what this is → is this my problem → what you do → how it works → proof → point of view → who is behind it → what they think → next step.

| Section | Content | Source of truth |
|---|---|---|
| Hero | "AI Product & Decision Systems Studio" · **Build better decisions into your business.** · positioning statement · Discuss a Project · Explore Our Work · evidence-first trust line | `src/content/home.ts` |
| Starting points | one already-published "when this helps" sentence per pillar (English and Persian) | `src/content/i18n/en.ts`, `fa.ts` (unchanged) |
| Three pillars | name, one line, link to each pillar page | `src/content/service-pillars.ts` |
| How we work | the method strip, unchanged wiring | `method` dictionary (Stage 4 rewrites it to five steps) |
| Selected work | Phoenix · Free Best Router · Bandpass (falls back to the owner-attested Company Brain until the Bandpass record exists), each with lifecycle and verification labels | `src/content/model/index.ts` |
| Point of view | the former thesis ("Organizations should think. Not just operate.") kept as a quote, with the simulator and architecture cards | existing living-organization copy |
| Founder | published sentences only; links to founder, journey, engineering work, résumé | existing `hero` dictionary |
| Insights | up to three article teasers read from the registry | `src/content/insights` |
| Next step | one business conversation | `src/content/home.ts` |

Also: site-wide brand title and description (`src/content/shared.ts`), OG image alt text, and the mobile sheet's "Start here" shortcuts (now "What we do" and "See our work" instead of two tools).

## Verification (local production build, port 4317)

| Check | Result |
|---|---|
| Typecheck · lint · build | exit 0 · exit 0 · exit 0 |
| Unit tests | see the commit (198 before this stage; new: `test/home.test.ts`) |
| `/en` and `/fa` | HTTP 200, one H1 each, correct `lang` and `dir` |
| Title length (EN / FA) | 48 / 65 characters (limit 65) |
| Description length (EN / FA) | 143 / 130 characters |
| Widths 1440 · 1366 · 390 · 375 · 320 | horizontal overflow 0 px in all ten cases; no text beyond the viewport edge |
| Clipped text / overlapping headings and buttons | none detected |
| Links in header and main | 0 broken in both languages |
| Console and page errors | 0 |

Evidence: `docs/website-audit/raw/stage3-home.json`, `docs/website-audit/shots/stage3-home-{en,fa}-{1440,390,320}.png` (not visually reviewed: this model cannot read images). Script: `scripts/audit/home_verify.py`.

## Defects found by verification and fixed before commit

1. An unevaluated route helper produced the literal link `/${locale}/proof` for the owner-attested Company Brain item → shared helper `src/lib/evidence-route.ts`, covered by a unit test.
2. Problem cards were built by splitting published sentences on semicolons; the sentences are punctuated differently in the two languages, which gave 4 cards in English and 3 in Persian → now one complete sentence per pillar (3 and 3).

## Known gaps carried forward

- The "How we work" strip still shows the current seven-step method until Stage 4's five-step rewrite is merged.
- The third work card is Company Brain (owner-attested) until the Bandpass record and page from Stage 5 are merged; the list then shows Bandpass automatically.
- The insights teaser shows three existing articles; the new monetization article from Stage 6 appears first once merged.
- All new Persian copy is machine-authored and needs native review (plan A9): hero, trust line, section titles and intros, point of view, next step, the two sheet shortcuts.
- The original brief's `5 wording was written before this session's context compaction and could not be retrieved verbatim; the copy follows the brief's structure and positioning, not its exact sentences.
- The `evidenceRoute` helper is not yet applied to the three pillar pages (owned by Stage 4 while that work is in progress); on Persian pillar pages their evidence links point at `/en/…`. To do after the Stage 4 merge.
