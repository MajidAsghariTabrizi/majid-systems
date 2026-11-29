# Reference visual audit — darkwoods.ai

**Scope of this audit:** what the reference actually is, measured in a real browser, so the Quantiviq
redesign can match its level of art direction without copying its artwork.
**Reference:** https://darkwoods.ai/ · **Mirror:** none · **Live site inspected:** yes (2026-11-29, 07:20–08:40 UTC)

## 0. How this evidence was collected

| Item | Value |
| --- | --- |
| Browser | Chromium 156.0.8078.4 via Playwright 1.64.0 (Python), headless |
| Viewports | 1920×1080, 1440×900, 1280×800, 768×1024, 390×844, 360×800 (primary: 1440×900) |
| Also rendered | prefers-reduced-motion context; mobile; a recorded desktop walkthrough |
| Entry status | HTTP 200, served by Cloudflare (Observed) |
| Capture type | Automated, headless. The renderer was SwiftShader (software), so frame rate and long-task timings are **not** representative of a GPU. |
| Pages inspected | / · /manifesto · /models · /pricing · /about · /director · /download · /models/glm-5-3 · docs.darkwoods.ai |
| Scripts | scripts/redesign/reference_audit.py, reference_query.py, image_probe.py, _inspect_audit.py |
| Evidence | docs/redesign/reference/ (audit-home-1440.json, audit-home-viewports.json, audit-home-reduced-motion.json, audit-pages.json, hero-composition*.json, motion-system.json, github-org.json, robots-and-sitemap.json, 60+ JPG captures, walkthrough-desktop-1440.webm) |

The agent that produced this audit cannot view images (the session model declares text input only,
verified by a refused image read). Every visual statement below therefore comes from computed styles,
DOM geometry, captured WebGL state, network inventory, or pixel statistics of the screenshots
(luminance percentiles, palette clustering, edge energy, frame differencing, coarse ASCII renders).
Subjective judgements that need human sight are listed as Not known in section 10.

## 1. What the reference is

| Question | Answer | Badge |
| --- | --- | --- |
| Product | Private AI platform: chat, image/video/audio "Studio", "Director" film maker, a $DARK token, desktop app | Observed (nav, sitemap) |
| Size | 109 URLs in 3 sitemaps: 3 landing, 84 model pages, 22 site pages | Observed |
| Builder | No generator meta, no __next/__nuxt/astro-island/Framer/Webflow markers. Hashed ES modules under /assets/ (Vite-style names), Tailwind v4 variables in a single 81 KB stylesheet (1,016 rules) | Observed |
| Framework (React/Vue/Svelte) | Not determined | Not known |
| Hosting | Cloudflare (response header + managed robots.txt content signals: search=yes, ai-train=no, use=reference) | Observed |
| Source code | github.com/darkwoodsai is an Organization with **0 public repositories** (created 2026-09-14) — there is no public website source to compare against | Observed |
| Language | English only (lang=en) | Observed |

## 2. Hero rendering technology (verified, not guessed)

| Question | Answer | Badge |
| --- | --- | --- |
| Visual medium | Real-time generative 3D scene — **not** photography, not video, not a pre-rendered image | Observed |
| Engine | Canvas with data-engine "three.js r186"; WebGL 2.0, GLSL ES 3.00 | Observed |
| Context attributes | alpha:true, antialias:false, depth:true, stencil:false, powerPreference:"high-performance" | Observed |
| Canvas size | Full first viewport: 1440×900 at 1× DPR, absolute, inset 0 | Observed |
| Asset payloads | 20 texture units created, **no** .glb/.gltf/.hdr/.exr/.ktx2/.bin/.wasm requested → the tree is procedural | Observed |
| Own scene modules | stage-*.js 555 KB decoded (engine), growth-scene-*.js 16.7 KB, branch-lines-*.js 18.2 KB, pulse-system-*.js 22.7 KB, random-*.js, brand-mark-path-*.js | Observed |
| Shaders captured | 32 sources, 16 programs | Observed |
| Branch rendering | 4 programs of thick screen-space lines (uniforms linewidth, resolution, dashScale/dashOffset/dashSize/gapSize, closestLineToLine) — the three.js Line2 family | Observed |
| Other geometry | 1 instanced program with alpha-hash dithering + environment map (hash2D/hash3D, getAlphaHashThreshold); 1 custom point program (uTime, uForm, uSize, uScale, uSpread, uColor, uOpacity) | Observed |
| Fog | Built into every program (fogColor, fogDensity, fogNear, fogFar) | Observed |
| Post-processing | Luminosity high-pass → 5 directional Gaussian passes → bloom composite → copy → tone-mapped output (UnrealBloomPass-style chain) | Observed |
| Custom ray-marching / SDF / fbm noise | None (keyword scan of all captured shaders) | Observed |
| Draw profile (cumulative, ~20 s after load) | 8,927 instanced draw calls (max 3,240 instances/draw), 3,705 array draws (max 14,596 vertices), 216 indexed draws | Observed, software renderer |
| Growth | Module name "growth-scene" + path/offset-distance keyframes → the tree grows and pulses travel along branches | Inferred |
| Where else WebGL is used | Only the homepage hero (plus one 600×520 diagram canvas in the Privacy section); every inner page has canvas:0, video:0 | Observed |

~~~mermaid
flowchart LR
  A["growth-scene.js<br/>procedural tree graph"] --> B["branch-lines.js<br/>Line2 thick segments"]
  A --> C["instanced mesh<br/>alpha-hash"]
  A --> D["points shader<br/>uTime / uSpread"]
  A --> E["pulse-system.js<br/>signals along paths"]
  B --> F["scene + fog"]
  C --> F
  D --> F
  E --> F
  F --> G["bright-pass"]
  G --> H["Gaussian blur x5"]
  H --> I["bloom composite"]
  I --> J["tone-mapped output"]
  K["DOM overlay<br/>composer + 7 mode chips"] -. anchored to scene nodes .-> A
~~~

## 3. What the hero looks like (pixel measurements)

| Metric | Value | Badge |
| --- | --- | --- |
| Pure black share (canvas only, luminance < 8/255) | 94.5 % | Observed |
| Lit pixels (luminance > 20/255) | 4.34 % of the frame | Observed |
| Mean luminance of the canvas frame | 4.52 / 255 | Observed |
| Pixels above mid-grey (> 128) | 0.83 % | Observed |
| Colour of the lines | Neutral silver-grey only: #272727, #3d3d3d, #4d4d4d, #606060, #7d7d7d, #a1a1a1, #c9c9c9 (k-means, k=7) | Observed |
| Accent | One green: #22c55e (text/tints), #16a34a (fills), on chips and nodes — the only hue on the page | Observed |
| Trunk | A bundle of parallel vertical strands, centred at x ≈ 710 px of 1440 (49 %), running from the crown base down to a bright root node at y ≈ 860 | Observed |
| Crown | Fan of hairlines spanning x ≈ 307–1152 px (59 % of the width) and y ≈ 78–470 px, dense at the centre, thinning to the edges | Observed |
| Composer | Borderless input at the tree's root: textarea 660×26 px at (390, 769), Send button 40×40 px | Observed |
| Headline | The composer's placeholder text, with a shimmer sweep; the H1 itself is screen-reader only (1×1 px) | Observed |
| Mode chips | 7 links (Chat, Studio, Audio, Agent mode, Code, Stake, Director mode) absolutely positioned on scene nodes by JS transforms, opacity pulsing 0.62–1.00 | Observed |

## 4. Layout system

| Token | Value | Badge |
| --- | --- | --- |
| Page | body #0a0a0a, stage #000 (--stage), root text #fff | Observed |
| Content width | max-width 1360 px; 40 px gutters at 1440; section top padding 112 px (pt-28) | Observed |
| Header | Fixed wrapper, transparent, 88 px tall, shrinks to 64 px after scroll (0.3 s padding transition) | Observed |
| Footer | One row, 48 px tall, ten 15 px links at 80 % white | Observed |
| Sections | Alternating two-column blocks: text column 520–600 px on the left or right, visual on the other side | Observed |
| Document height | 1920→11,590 · 1440→10,942 · 1280→10,524 · 768→13,565 · 390→15,589 · 360→15,545 px | Observed |
| Horizontal overflow | None at any of the six viewports | Observed |
| Cinematic block | "Director": 3,745 px tall section with a sticky 100 vh video stage (webm + poster, brightness 1.5 / saturate 1.25) and 244.8 px display type | Observed |

## 5. Typography (all sizes measured from computed styles)

| Role | Family | Size / line-height | Weight | Letter-spacing | Colour | Badge |
| --- | --- | --- | --- | --- | --- | --- |
| Body | Instrument Sans Variable (self-hosted, 30 KB woff2) | 14 / 21 px (×1.5) | 400 | normal | #f5f5f5 | Observed |
| Secondary / tertiary text | Instrument Sans | 14 px | 400 | normal | #8c8c8c / #5c5c5c | Observed |
| Section heading (H2) | Instrument Sans | 44 / 46.2 px (×1.05) | 500 | −1.32 px (−0.03 em) | two-tone: first phrase #8c8c8c, rest #f5f5f5 | Observed |
| Section lead | Instrument Sans | 18 / 27 px (×1.5), max 520 px | 400 | normal | #8c8c8c | Observed |
| Sub-heading (H3) | Instrument Sans | 19 / 22.8 px and 21 / 24.15 px | 500 | −0.38 / −0.42 px | #f5f5f5 | Observed |
| Eyebrow / chip label | Geist Mono Variable (23 KB woff2) | 11.5 px, uppercase | 400 | +0.345 px | white 90 % or #5c5c5c | Observed |
| Statistic value | Instrument Sans | 20 / 26 px | 500 | −0.2 px | #f5f5f5 | Observed |
| Nav link | Instrument Sans | 15 / 22.5 px | 400 | normal | white 85 % | Observed |
| Wordmark | Instrument Sans | 18 px | 400 | normal | #fff | Observed |
| Editorial H1 (manifesto) | Instrument Sans | 72 / 73.44 px | 500 | −2.88 px | #fff, 640 px column | Observed |
| Site H1 (about, pricing) | Albert Sans Variable | 44 / 55 px | 600 | −1.1 px | #fff, 728 px column | Observed |
| Display (Director) | Albert Sans Variable | 244.8 / 195.84 px | 800 | −9.792 px | #f5f5f5 | Observed |
| Weight usage | 400 on 638 text nodes, 500 on 60, 600 on 2, 800 on 2 — almost no bold | | | | | Observed |

## 6. Colour and components

| Component | Rest | Hover / active | Shape | Badge |
| --- | --- | --- | --- | --- |
| Text tiers | #f5f5f5 · #8c8c8c · #5c5c5c · white at 90/85/80/65 % | — | — | Observed |
| Accent | #22c55e; tint rgba(34,197,94,.14); solid #16a34a | — | — | Observed |
| Surfaces | #121212; white at 3.3 % / 5 % / 7 % / 8 % / 12 % | — | hairlines, no borders, no shadows | Observed |
| Danger | #f05252 at 14 % tint | — | — | Observed |
| Nav pill (active) | green 14 % fill, #22c55e text | text #050505 on solid green | 32 px tall, fully rounded, 0 12 px | Observed |
| Header CTA | white 25 % fill, #fff text | — | 40 px tall, fully rounded, 0 20 px | Observed |
| Mode chip | white 7 % fill, white 90 % text | — | 32 px tall, radius 10 px, 0 12 px | Observed |
| Primary button | #f5f5f5 fill, #000 text | — | 40 px tall, radius 14 px, 0 16 px, 15 px w500 | Observed |
| Accent button | #22c55e fill, #050505 text | — | same | Observed |
| Secondary button | white 12 % fill, #f5f5f5 text | — | same | Observed |
| Image tile | WebP, 12 px radius, sunken placeholder | — | 3:2, 3:4, 1:1, 16:9 | Observed |
| Nav hover | — | hovered link → #fff, **siblings fade to 0.45** | 0.15 s cubic-bezier(.4,0,.2,1) | Observed |

## 7. Motion system

| Layer | What it does | Timing | Badge |
| --- | --- | --- | --- |
| Scene | Continuous ambient growth/pulse; consecutive frames 1.5 s apart differ on 11–14 % of pixels | every frame | Observed |
| Pointer | No measurable parallax (pointer-move diff equals time-only diff) | — | Observed |
| Scroll reveal | opacity 0→1 with translateY 6 px + scale .98→1 ("rise"); blur 8→0 ("materialize") | inline, JS-driven | Observed |
| Path pulses | dots travel along SVG paths via offset-distance ("root-pulse", "director-pulse", "fork-request") | 6 s / 9 s loops, staggered delays 0–10.8 s | Observed |
| Loops | prompt shimmer 3.8 s, ledger fall 3.6 s (rows drop 46 px, re-enter), caret blink, breathing scale 1→.988 | linear, infinite | Observed |
| UI transitions | colour/background .15 s, opacity .2 s, header padding .3 s | cubic-bezier(.4,0,.2,1) | Observed |
| Anchoring | scroll-behavior smooth, 14 in-page anchors | — | Observed |
| Reduced motion | CSS animations: 0 running; canvas frames 1.6 s apart are pixel-identical (diff 0.000) — the scene freezes | — | Observed |
| Total | 29 CSS animations, 23 transformed elements on first load | — | Observed |

## 8. Mobile and tablet

| Viewport | Findings | Badge |
| --- | --- | --- |
| 390×844 | Header 80 px: wordmark + one pill, **no hamburger**; nav links are hidden. Scene box 350×304 px; the 7 chips leave the scene and wrap into two 30 px rows in normal flow; composer 350 px wide, 18 px input text | Observed |
| 768×1024 | Full-viewport canvas, chips stay anchored in the scene, composer 688 px wide | Observed |
| All | Single-column reflow, centred text in the hero, no horizontal overflow | Observed |

## 9. Inner pages — three page families

| Family | Pages | Column | H1 | H2 | Body | Badge |
| --- | --- | --- | --- | --- | --- | --- |
| Marketing landing | / | 1360 px | sr-only (composer placeholder) | 44 px two-tone | 14 / 18 px | Observed |
| Editorial | /manifesto | 640 px | 72 px w500 | 32 / 35.84 px w500 | 18 / 15 px | Observed |
| Site/utility | /about, /pricing, model pages, docs | 728 px | 44 / 55 px w600 Albert Sans | 22 / 33 px w600 | 14 px, white 60–80 % | Observed |

Shared on every page: #0a0a0a stage, Instrument Sans 14 px body, Geist Mono labels, white or green
pill buttons, transparent header, 88 px footer. Inner pages carry **no** WebGL and **no** video.

## 10. Performance (software renderer — treat as a lower bound, not as field data)

| Metric | Value | Badge |
| --- | --- | --- |
| DOMContentLoaded / load / FCP | 1,447 / 2,168 / 1,668 ms | Observed, n=1, software |
| LCP | 1,668 ms — element: the 18 px composer placeholder span (8,162 px²), not the canvas | Observed, n=1, software |
| CLS | 0 | Observed, n=1 |
| Requests / transfer | 25 resources, 836.7 KB transferred (1.81 MB decoded) | Observed |
| Largest payloads | stage engine 145 KB, analytics script 122 KB, main 68.8 KB, poster 86.7 KB, CSS 17.2 KB, fonts 32 + 30 + 23 KB | Observed |
| Long tasks | 440 ms and 447 ms during start-up | Observed, software |
| Frame rate | 7 frames in 2.3 s under SwiftShader — meaningless for real GPUs | Not known (real GPU) |

Not known (needs a sighted reviewer or a GPU): how organic the branch structure reads at full
size, the perceived brightness of the bloom, sub-pixel line quality on high-DPI displays, and
field Core Web Vitals.

## 11. What this means for Quantiviq (derived)

1. The medium is the message: the reference hero is a **living drawing** — hairlines, void, one
   accent, motion — built from code. A photographic or AI-generated tree picture is a different
   technique and cannot reach the same result. (Inferred from sections 2–3.)
2. Restraint is measurable: ~95 % of the hero is empty black; the type scale is narrow
   (11.5 → 18 px for almost everything, 44 px for section headings); one accent hue; no borders,
   no shadows, no gradients on surfaces.
3. The product sits inside the scene: the reference embeds its input box at the tree's root and
   anchors navigation chips to scene nodes. Quantiviq's seven organizational layers can occupy the
   same structural role without changing their copy or links.
4. Motion is ambient and linear, with staggered delays; reveals travel only 6 px; everything stops
   under prefers-reduced-motion, including the canvas.
5. Inner pages are deliberately quiet: typography, hairline tables, mono labels — the spectacle is
   reserved for one place.
6. Nothing here may be copied: no Darkwoods image, text, logo, or code is used in Quantiviq. Only
   the measured principles above inform the design system.
