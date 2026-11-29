# Quantiviq Design System — "Living System" v3

Status: implemented on branch `redesign/quantiviq-living-system-20261129`; source of truth is `src/app/design-system/`.
Owner constraints honoured: all EN/FA copy verbatim, URLs and API contracts unchanged, simulator engine untouched.

## 1. What the system is

One global system for 35 templates × 2 locales, composed of five files loaded **last** in every layout (after the legacy stylesheets):

| File | Role | Size |
| --- | --- | ---: |
| `tokens.css` | Semantic tokens + legacy-name bridge (`--canvas`→stage-1, `--ink`→ink-1, `--brand`→accent …) + `[lang="fa"]` typography | 165 lines |
| `base.css` | Elements, focus ring, selection, links, code, tables, forms, shared primitives (`.container`, `.eyebrow`, `.lead`, `.btn`, `.chip`, `.tag`, `.stat-*`) | ~230 lines |
| `components.css` | Header bar, nav, menus, mobile sheet, language tabs, footer, skip link, reveal primitives | ~250 lines |
| `migration.css` | Hand corrections a token substitution cannot express (text on accent fills, simulator palette, page-hero gradient) | ~90 lines |
| `home.css` | The home page ("living organization") — replaces the deleted `living-organization.css` | ~480 lines |

```mermaid
flowchart LR
  L[legacy globals / signature / solutions / exec CSS] --> T[tokens.css]
  T --> B[base.css] --> C[components.css] --> M[migration.css]
  M --> H[home.css · homepage only]
  T -. re-binds legacy names .-> L
```

Strategy: the 11 legacy stylesheets were **not rewritten**. Their colour literals were migrated in place (192 property-aware replacements, `scripts/redesign/migrate_colours.py`), and every legacy custom property is re-bound in `tokens.css`, so legacy components adopt the dark stage without DOM or copy changes.

## 2. Colour

Measured with `scripts/redesign/_colors.py` (WCAG 2.x relative luminance). Ratios are against `--stage-1` unless noted.

| Token | Value | Use | Contrast |
| --- | --- | --- | ---: |
| `--stage-0` | `#060507` | void: hero backdrop, footer | — |
| `--stage-1` | `#0c0b0d` | page | — |
| `--stage-2` | `#141216` | raised: header bar, menus, panels | — |
| `--stage-3` | `#1c191e` | cards, inputs, chips | — |
| `--stage-4` | `#26222a` | hover / pressed | — |
| `--ink-1` | `#f4efe8` | primary text | 17.2:1 (13.7:1 on stage-4) |
| `--ink-2` | `#c9c1ba` | secondary text | 11.1:1 |
| `--ink-3` | `#948c88` | tertiary, captions, meta | 5.9:1 (4.7:1 on stage-4) |
| `--ink-4` | `#6c6562` | disabled text, decorative glyphs only | 3.4:1 — **never for content text** |
| `--accent` | `#e083a3` | links, active state, focus ring | 6.3:1 |
| `--accent-strong` | `#ec9bb6` | link hover | 7.3:1 |
| `--accent-fill` / `--on-accent` | `#d96f93` / `#0c0b0d` | solid accent fill + its ink | 6.6:1 |
| `--amber` | `#e39663` | data emphasis, root node | 8.2:1 |
| `--green` | `#6cd0ac` | success / live | 10.5:1 |
| `--cyan` | `#63cee3` | information | 10.7:1 |
| `--danger` | `#f08c78` | errors | 7.5:1 |
| `--line` / `-quiet` / `-strong` | ivory @ .10 / .06 / .18 | hairlines instead of borders/shadows | decorative |

Accent discipline: **one accent per surface**. Rose (`--accent`) is the only interactive hue; amber marks the tree root; signal colours appear only in data/status. The brand burgundy (`#542b3a`) survives in the brand mark (favicon field) only.

Primary actions are **ivory fills with dark ink** (`--ink-1` on `--action-ink`, 15:1) — the one lit element on any panel; accent fills always carry dark ink (`--on-accent`).

## 3. Typography

| Role | EN | FA | Size (clamp) | Line-height | Tracking |
| --- | --- | --- | --- | --- | --- |
| Display | Inter 500 | Estedad 600 | 44 → 84 px | 1.02 | −0.035em / 0 |
| H1 | Inter 500 | Estedad 600 | 34 → 52 px | 1.08 | −0.025em / 0 |
| H2 | Inter 500 | Estedad 600 | 26 → 38 px | 1.14 | −0.02em / 0 |
| H3 / H4 | Inter 600 | Estedad 600 | 20 → 22 / 16 px | 1.3 | −0.01em / 0 |
| Lead | Inter 400 | Estedad 400 | 18 → 21 px | 1.55 | 0 |
| Body | Inter 400 | Estedad 400 | 16 px | 1.65 (FA 1.95) | 0 |
| Support | Inter 400 | 14 px | 1.6 | 0 |
| Micro / eyebrow | JetBrains Mono 500 | Estedad 600 | 12 px | 1.4 | +0.12em uppercase / none |

Rules: no negative tracking and no uppercase transforms in FA; `[lang="fa"]` restores Estedad and line-height 1.95 for body; numbers in mono; `text-wrap: balance` on headings, `pretty` on paragraphs.

## 4. Shape, elevation, spacing

- Radii: 12 (default) · 18 (panels/plates) · 10 (buttons — rounded rectangles, deliberately **not** pills) · 999 (chips, layer labels).
- Elevation = hairline + soft shadow: `--shadow: 0 0 0 1px var(--line-quiet)`; `--shadow-lift` adds `0 24px 48px -28px rgba(0,0,0,.9)`. No borders thicker than 1px.
- Layout: max 1200 (1360 wide, 720 narrow), gutter `clamp(1rem, 3vw, 2.5rem)`, header 64px, section rhythm `clamp(4.5rem, 12vh, 9rem)`.
- Chips: h32, mono 12px uppercase, hairline, stage-3 fill; active = accent tint + accent line. Buttons: h48 (header h38), weight 600.

## 5. Motion

| Primitive | Spec | Reduced motion |
| --- | --- | --- |
| Scene growth | 2.8s ease-out from the root on first sight | static frame t = 37 (identical to the poster frame) |
| Scene pulses | 1 sprite per layer path, period 5.2–7.4s | none |
| Layer change | 420ms mix on the active band (colour + width + alpha) | instant |
| Scroll cue | 2.2s loop | stopped |
| Node pulse ring | 2.4s loop | none |
| Reveal | fade + 12px rise, 560ms, staggered ≤ 3 steps | visible immediately |
| Hover/press | 150–220ms ease-out | colour only |

Policy: `prefers-reduced-motion: reduce` freezes the canvas pixel-identical to the poster frame, disables loops, and keeps only colour transitions. The home page additionally offers a visible pause toggle (`LivingMotionControl`), state shared through the `LivingHome` context. The renderer pauses when the canvas is off-screen, the tab is hidden, or the page is paused; DPR is clamped at 2; a lost WebGL context emits `scene-fallback` and the poster remains.

## 6. The hero scene (original, generated)

- Geometry: seeded PRNG (mulberry32, seed 20261129) → 17,472 segments, ~5,200 nodes, 2,603 tips, 7 bands with one anchor tip each (design, workflows, runtime, router, brain, tools, learning) alternating sides up the crown. Plane 1000×1333 (3:4), ground y = 1150, crown 150 → 740.
- Renderer: WebGL2, instanced triangle strips (one draw call per pass: core + glow), point sprites for nodes/pulses, no dependencies, no post-processing. GLSL ES 3.0 pitfalls hit and fixed: `active` is a reserved word (renamed `on`); reversed-edge `smoothstep` is undefined (rewritten as `1.0 − smoothstep(lo, hi, x)`); the across-varying must be signed (`abs` in the fragment shader).
- Poster: same engine rendered offline at 1200×1600 (102 KB WebP) and 600×800 (35 KB), `fetchpriority=high`; it is the LCP element and the no-JS / no-WebGL / context-loss fallback.
- Measured (675×900, layer none): pure-black 88.0 %, lit (>20) 7.46 %, mean luminance 12.2/255, saturated 0.31 %, Sobel p95 52. Reference target (darkwoods.ai): 94.5 % / 4.34 % / 4.52 / — / 43. Our glow is wider and the total energy ~2.7× the reference; kept deliberately so the tree reads on both OLED-dark and non-OLED panels. Concepts compared in `HERO_CONCEPT_COMPARISON.md`.

## 7. Legacy bridge (what old names resolve to)

| Legacy | Now | Legacy | Now |
| --- | --- | --- | --- |
| `--canvas` / `--bg` | stage-1 | `--ink` / `--fg` | ink-1 |
| `--surface` / `--card` | stage-2 | `--ink-2` / `--fg-muted` | ink-2 |
| `--bg-elev` | stage-3 | `--fg-faint` | ink-3 |
| `--brand` / `--accent-2` | accent | `--on-brand` | on-accent |
| `--celadon` | sand | `--copper` | amber |
| `--border` / `--line` | line-strong / line | `--paper` | stage-1 |
| `--ex-*` (exec) | stage/ink bridge | `--sq-*` (simulator, scoped on `.sim-frame`) | stage ramp + role hues |

## 8. Verification hooks

- `contrast_probe.py` — full-page text/background pairs, signature-grouped (41 key routes: 5,751 nodes, **0 failures** after the migration fixes).
- `surface_probe.py` — light surfaces, images, light SVG paint (only ivory buttons and the skip link remain light, by design).
- `home_probe.py` / `overflow_probe.py` / `qa_sweep.py` — layout geometry, overflow, console errors, CLS/LCP.
- `scene_metrics.py` — black / lit / mean / saturation / Sobel for scene renders.
