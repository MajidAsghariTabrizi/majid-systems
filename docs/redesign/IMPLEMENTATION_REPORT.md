# Implementation report — Quantiviq "Living System" redesign

Branch `redesign/quantiviq-living-system-20261129` on top of `af1eefe`. Scope: every template, both locales, homepage hero rebuilt as an original generative tree. Copy, URLs, redirects, API contracts, SEO metadata, simulator engine and scenarios, analytics IDs, deploy scripts: unchanged.

## Headlines

1. 🔁 The earlier homepage attempt was a styling pass on a photograph; this one replaces the medium (generated WebGL tree + poster from the same engine) and the system underneath it (tokens → base → components → migration → home), site-wide.
2. ✅ Measured: 41 key routes — contrast failures 956 → **0**; text on light backgrounds 18.4 % → **2.0 %** (ivory buttons only); horizontal overflow at 360 px **0 pages**; console errors **0**; unit tests **167/167**.
3. ⚠️ Hero render is ~1.8× the reference's lit area (7.5 % vs 4.3 %) — a deliberate readability trade-off, owner to judge visually.

## By area

| Area | What changed | Files | Evidence |
| --- | --- | --- | --- |
| Design tokens | New semantic token set (5 stages, 4 inks, 1 accent, 4 signals, 3 hairlines, 5 radii, type scale, motion durations); legacy names re-bound; FA typography block | `tokens.css` (165 lines) | `DESIGN_SYSTEM.md` |
| Base / components | Elements, focus ring, selection, forms, tables; header bar (rgba(12,11,13,.74) + blur, 88 → 64 px), menus, sheet, lang tabs, footer, skip link, reveal primitives | `base.css`, `components.css` | home_probe headerH 65 |
| Legacy migration | 192 property-aware colour replacements across 11 stylesheets (`migrate_colours.py`) + hand corrections (`migration.css`) | 11 CSS files | contrast probe 0 failures |
| Page heroes | `.q-hero` ivory-ended gradient → accent glow over stage | `migration.css` | contact hero mean lum 16.3, >245: 0 % |
| Header | Brand mark inlined from `favicon.svg` (burgundy field, sand frame, ivory Q); CTA hidden ≤ 600 px (lives in the sheet) | `Header.tsx`, `components.css` | overflow probe [] at 360 |
| Hero scene | Seeded geometry (17,472 segments, 7 anchor bands) + WebGL2 instanced renderer (core + glow passes, point sprites, growth, pulses, RTL mirror, pause/visibility gating, context-loss fallback) | `scene/geometry.ts`, `scene/renderer.ts`, `LivingScene.tsx` | `HERO_CONCEPT_COMPARISON.md` |
| Homepage | `LivingAnatomy` rewired to generated anchors (buttons, labels, inspector copy verbatim); `home.css` replaces `living-organization.css` (deleted); posters preloaded; atmosphere uses the poster | `page.tsx`, `LivingAnatomy.tsx`, `LivingAtmosphere.tsx`, `home.css` | `home_probe.py` 6 viewports |
| Simulator | CSS-only palette rebind (`--sq-*` on `.sim-frame` → stage ramp + role hues) | `migration.css` | computed surfaces = stage-3/0 |
| Insight heroes | 40 SVGs re-paletted for dark; 116 text nodes ≥ 4.5:1 | `public/insights/heroes/**` | `_svg_text_probe.py` 0 failures |
| Meta | theme-color `#0c0b0d`, `color-scheme: dark` in 3 layouts | 3 layouts | — |

## Bugs found and fixed during the build (Observed)

- `vAcross = abs(corner)` collapsed to 1 at all four vertices → no line was ever drawn; fixed by passing the signed value and taking `abs` in the fragment shader.
- Reversed-edge `smoothstep(1.0, 0.45, x)` is undefined in GLSL ES 3.0 → rewritten.
- `active` is a reserved word in GLSL ES 3.0 → `on`.
- Plane Y was flipped (`uPlane.y − y`) → tree rendered upside down.
- `destroy()` lost the WebGL context → React StrictMode remount produced `shader: null`; buffers/programs are deleted instead, context kept.
- `.lo-hero` inherited `section { padding: 5rem 0 }` from globals → hero 160 px too tall; reset.
- `migration.css` selector list was broken by an append (text on accent fill lost) → repaired, re-verified.
- `.site-header-actions` overflowed at 360 px (+119 px) → CTA hidden ≤ 600 px.

## Motion system

Growth 2.8 s, layer mix 420 ms, pulses 5.2–7.4 s, scroll cue 2.2 s, node ring 2.4 s, reveal 560 ms; all loops stop under `prefers-reduced-motion` and the canvas renders the identical static frame t = 37 that the poster shows; the home page has a visible pause toggle (shared context).

## Not changed (verified by probes)

Text content (CONTENT_BASELINE gate, run at end of QA), `/api/*` contracts (no API file touched), simulator engine (`sim/*` untouched), SEO tags (only theme-color/colorScheme viewport fields changed), `/` → `307 /en` relative redirect.
