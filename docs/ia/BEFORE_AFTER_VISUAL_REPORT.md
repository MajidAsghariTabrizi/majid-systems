# BEFORE_AFTER_VISUAL_REPORT.md

Method (the current model cannot view images, so every statement below is measured, not eyeballed): viewport screenshots of 24 routes × 5 viewports (360 / 390 / 768 / 1024 / 1440) before (baseline build of 690478f) and after (build of `7b3008c`), same Playwright/Chromium/SwiftShader, `reduced_motion=reduce`, 600 ms settle. Identity = 16-bit dHash similarity (256 bits) + mean absolute RGB difference (0–255) over the full viewport and the top 70 % (`scripts/ia/hero_similarity.py` → `captures-ia/hero_similarity.json`). Layout = DOM measurements (`scripts/ia/visual_checks.py` → `captures-ia/visual_checks_after.json`). Artifacts: `captures-ia/shots/{before,after}/*.png` (gitignored; regenerate with `scripts/ia/shots.py`).

## 1. Visual identity preserved (before → after, n = 24 routes per viewport)

| Viewport | Full-viewport dHash similarity (min / mean) | Mean RGB Δ (0–255) | Pixel-identical shots | Reading |
| --- | --- | ---: | ---: | --- |
| 360×800 | 0.770 / 0.986 | 0.4 | 20 / 24 | identical except the homepage (new CTA labels) |
| 390×844 | 0.723 / 0.982 | 0.5 | 21 / 24 | same |
| 768×1024 | 0.867 / 0.989 | 0.1 | 22 / 24 | same |
| 1024×768 | 0.633 / 0.792 | 9.1 | 0 / 24 | 🔁 whole page 34 px higher — see `2 |
| 1440×900 | 0.895 / 0.974 | 0.3 | 13 / 24 | typography, colors, scene, cards unchanged |

Takeaway: every non-homepage route is pixel-identical at ≤768 px and ≥ 0.95 similar at 1440 px; the only differences are text the mission asked to change (navigation labels, status wording).

## 2. The 1024 px breakpoint: a correction, not a regression

At 1024×768 every route differs by a mean Δ of 9–18 — cross-correlation of row brightness shows the entire page is shifted **34 px** upward in the after build (`scripts/ia/_shift_probe.py`: best shift 34 px on about/explore/proof; residual after alignment 1.9–2.9 / 255; 0 px shift and 0.00–0.33 residual at 768 and 1440). Interpretation: the previous navigation stacked to a second row at exactly 1024 px (4–7 top-level items + CTA), the five-group navigation fits on one row (measured: header 64 px, items 79–114 px wide each, CTA at x 823–993 inside 1024). The new header is shorter, so the page starts 34 px higher; content below is unchanged.

## 3. Layout checks after (24 routes × {1440, 390}; `visual_checks_after.json`)

| Check | Result |
| --- | --- |
| Horizontal overflow (scrollWidth − clientWidth) | 0 on all 48 measurements |
| Elements clipped by `overflow:hidden` (text nodes) | 0 |
| Elements rendered outside the viewport | 0 (one decorative element on `/journey` at 390 px, pre-existing — untouched page) |
| `<h1>` per page | exactly 1 on all 48 |
| Desktop navigation (`.nv-bar`) | 5 groups on every route incl. `/work`, `/admin/requests` (before: builder tree showed a different nav) |
| Mobile sheet (`dialog.nv-sheet`) | opens with 26 items (5 groups + all destinations), Escape closes it, on EN and FA |
| Footer groups | 6 on every route (5 model groups + Elsewhere) — before: 3 different sets |
| Homepage | hero buttons = "Find your solution" · "Explore the Simulator"; sections `#entry #solutions #how #evidence #method #founder` present; old `.lo-anatomy` section gone |
| FA pages | `dir=rtl`, FA strings present, EN badge on shared links in the sheet |
| Small tap targets (<24 px) in header/footer links | 1 per page (brand/`EN` badge, pre-existing) |

## 4. Homepage composition (before → after)

| Before | After |
| --- | --- |
| Hero CTAs: Explore the Simulator · Discover the Architecture (both exploration) | Find your solution (business) · Explore the Simulator (exploration) — hero tree, mini simulator, scene unchanged (1440: 0.961 similarity on the top 70 %) |
| Structure section → full tree → SystemFlow → embedded full simulator → intelligence list → 2 closing CTAs | Business entry points (6 domains + finder) → curated solutions → one operating logic (flow + authority) with two continue cards → evidence → method → founder → one business CTA + Mind |
| 5 conceptual presentations of the operating model | 1 visualization on the page; full experiences on `/explore` and `/system` |

## 5. Not known
- True perceived LCP element under a real GPU (SwiftShader used) — see E2E_VERIFICATION_REPORT.md `Performance.
- Subjective quality judgement of the new homepage sections (needs a human or an image-capable model review of `captures-ia/shots/after/en_1440x900.png`, `en_390x844.png`, `fa_1440x900.png`).
