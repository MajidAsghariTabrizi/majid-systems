# Visual QA report

**STATUS: AT RISK on the ≥ 90/100 rubric gate** — every measurable criterion passes, but the agent cannot see images; the two criteria that need a human eye (perceived aesthetic quality, hero fidelity against the reference) are unresolved until the owner reviews the isolated preview.

Environment: Chromium 156 headless (SwiftShader), Next dev server on the branch, 2026-11-29. All numbers below are Observed unless marked.

## Rubric (internal)

| # | Criterion | Target | Measured | Score |
| --- | --- | --- | --- | ---: |
| 1 | Text contrast, WCAG 2.2 AA | 0 failures | axe: **0** color-contrast nodes after fixes (41 key routes × 2 viewports); contrast_probe 5,751 nodes / 0 failures | 10 |
| 2 | Light surfaces removed | ≤ 3 % text on light | **2.0 %** (113/5,751) — ivory buttons + skip link only; contact hero gradient fixed (>245: 0 %) | 10 |
| 3 | Hero originality and technique | original, ≥ 3 concepts | 3 concepts generated and measured (`HERO_CONCEPT_COMPARISON.md`); zero reference assets; WebGL2, no deps | 10 |
| 4 | Hero fidelity to reference targets | black ≥ 90 %, lit ≈ 4.3 %, mean ≈ 4.5 | black 88.0 % · lit 7.46 % · mean 12.2 · Sobel p95 52 (ref 43) | 7 |
| 5 | Typography system | one scale, FA rules | display 44→84 px, 9 roles; FA: Estedad, no tracking/uppercase, lh 1.95 (computed on /fa) | 10 |
| 6 | Layout integrity | 0 overflow, 0 errors | 246 page-loads: non-200 **0**, console errors **0**, failed requests **0**, overflow **0** after the chip-wrap fix | 10 |
| 7 | Motion + reduced motion | frozen, pixel-identical | reduced: frame diff 0 (max 0) over 1.5 s, 0 running animations, `data-motion=paused`; live: 3 animations, frames differ | 10 |
| 8 | Responsive geometry | 6 viewports × 2 locales | hero fills the viewport at 1920/1440/1280 (ratio 0.75 kept), stacks at 768/390/360; chips never overlap copy; RTL mirrored (/fa plane at x 193 vs 1008) | 9 |
| 9 | System consistency | one token bridge | 192 replacements + bridge; 41 key routes 0 contrast failures; simulator surfaces = stage ramp | 9 |
| 10 | Perceived aesthetic quality (human eye) | owner approval | **Unknown** — not scoreable by this agent | n/a |
| | **Measurable subtotal (9 criteria)** | ≥ 90 | (85 + criterion 10)/10 | **85/100** → ≥ 90 needs criterion 10 ≥ 5/10 *and* is still short: 94 if 10/10 | AT RISK |

Correction to the subtotal: with criterion 10 unknown the maximum reachable is 95 (if 10/10); the gate therefore hinges on the owner's score and on criterion 4. Raising criterion 4 (narrower glow: lit → ~5 %, mean → ~8) is a 2-line shader change if the owner prefers the reference's austerity.

## Viewport matrix (home hero)

| Viewport | Hero height | Plane (w×h) | Copy column | Chips inside plane | Overlap with copy | Scene live |
| --- | ---: | --- | --- | --- | --- | --- | --- |
| 1920×1080 | 1016 | 512×683 (bottom-aligned) | 400–960 | yes | none | yes |
| 1440×900 | 836 | 446×595 | 160–720 | yes | none | yes |
| 1280×800 | 736 | 371×495 | 78–638 | yes | none | yes |
| 768×1024 | stacked (1477) | 480×640 | full width | yes | none | yes |
| 390×844 | stacked (1411) | 358×477 | full width | yes (chips 72–103 px) | none | yes |
| 360×800 | stacked (1370) | 328×437 | full width | yes | none | yes |
| 1440×900 /fa (RTL) | 836 | 446×595 at x 193 (mirrored) | 720–1280 | yes | none | yes |
| 390×844 /fa | stacked | 358×477 | full width | yes | none | yes |

Scroll width equals viewport width on every row; `overflow_probe` at 360 px returns `[]` for /en, /en/explore, /en/lab after fixes.

## Full-page sweeps

- `qa_sweep.py` — 41 key routes × 6 viewports = 246 loads (15 min): see criterion 6.
- `contrast_probe.py` — 5,751 text nodes, 0 failures; "on light" 113 nodes = `.btn-primary`/`.lo-button-primary`/`.nav-cta`/`.skip-link` (dark ink on ivory, 15:1).
- `surface_probe.py` — light surfaces only those buttons; SVG light paint 0/0 on all key routes; images: scene posters + book covers + OG images (unchanged).
- `a11y_probe.py` — axe-core 4.10.2, tags wcag2a/aa, wcag21a/aa, wcag22aa: see `ACCESSIBILITY_REPORT.md`.
- Insight hero SVGs: 40 files, 116 text nodes ≥ 4.5:1 (`_svg_text_probe.py`).

## Page brightness (1440 px full-page screenshots, mean luminance /255, share > 128)

| Page | Mean | > 128 | > 245 | Note |
| --- | ---: | ---: | ---: | --- |
| Home | ~10 | ~1.6 % | 0 % | void stage, tree at ~7 % lit |
| Explore | 18.5 | 1.7 % | 0 % | simulator now stage-3/0 |
| Meet (exec) | 20.9 | 4.1 % | 0 % | portrait area |
| Solutions | 23.2 | 4.5 % | 0 % | ivory buttons + imagery |
| Insights | 20.5 | 2.4 % | 0 % | |
| About | 31.9 | 9.4 % | 0 % | portrait photograph (content, unchanged) |
| Contact hero | 16.3 | 1.6 % | 0 % | after gradient fix |

## Findings fixed during QA

- Header action group overflowed at 360 px (+119 px) → CTA hidden ≤ 600 px (the sheet carries it).
- `.chip` inherited `white-space: nowrap` from the system → sentence notes in explore/lab spilled (+22 px / +17 px) → chips wrap again; system chips keep nowrap.
- `.q-hero` gradient ended in ivory → accent glow over stage.
- `.lo-tree-index` / `.loop-return` used ink-4 (3.4:1) → ink-3.
- Simulator idle journey step (ink-3 @ .85 → 4.1:1) and lab `.mute` rows (ink-3 @ .8 → 4.0:1) → ink-2 / opacity 1.

## Not known

- Perceived quality at real GPU rendering (numbers above are SwiftShader at DPR 1); on a GPU the glow pass is identical in geometry, so only anti-aliasing differs.
- How the 7 chips read over the densest part of the crown on a 2× phone panel (blur + 62 % void fill are the mitigations; 390 px probe shows chips 72–103 px wide, 32 px tall, inside the plane).
