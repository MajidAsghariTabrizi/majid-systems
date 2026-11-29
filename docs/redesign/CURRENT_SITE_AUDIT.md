# Current site audit — quantiviq.xyz as deployed

**Live site inspected:** yes (2026-11-29, 08:40–10:30 UTC) · **Mirror audited:** the same commit built locally
(af1eefe) and served on an isolated port — every measurement below comes from that build or from the live origin
where stated · **Baseline branch:** fix/living-tree-ui-20261128 @ af1eefe

## 1. What is deployed

| Question | Answer | Badge |
| --- | --- | --- |
| Stack | Next.js 14.2.18 (App Router, React 18.3.1, TypeScript), plain CSS — no Tailwind, no CSS-in-JS, no component library | Observed |
| Routes | 220 prerendered paths: 213 public HTML pages (EN 95, FA 95, shared/unlocalized 23), 7 feeds/manifests, 4 API endpoints, 4 dynamic routes — full list in ROUTE_INVENTORY.md | Observed |
| Deployment | Self-hosted VPS behind nginx/1.24.0 (Ubuntu), SHA-pinned prepare/activate scripts, no CDN | Observed |
| Live commit | **af1eefe** — live HTML carries the markers of the fix commit (preload media query "min-width:1001px", the lo-anatomy node) and not those of e2eb66e; live /en is 57,188 bytes vs 57,141 bytes for the local build of af1eefe | Observed |
| Caching | HTML: s-maxage=31536000, stale-while-revalidate; /_next/static immutable | Observed |
| Analytics | Umami, served same-origin from /_q/script.js through an nginx tunnel; loaded client-side only when NEXT_PUBLIC_UMAMI_WEBSITE_ID is set at build time → an unset variable makes a preview analytics-free by construction | Observed |
| Locale routing | / → 307 /en (or /fa by cookie); legacy root paths 308 → /en/…; shared routes (/journey, /work, /notes, /profile, /resume, /engineering, /open-source, /admin) are unlocalized | Observed |
| Tests | node --import tsx --test test/*.test.ts → 18 files, 167 passing (session start) | Observed |

## 2. Styling architecture

| Layer | Size | Root variables | Hard-coded hex colours | !important | @media | Loaded on |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| globals.css | 205.8 KB | 90 | 144 | 16 | 40 | every page |
| solutions.css | 40.3 KB | 0 | 6 | 0 | 7 | locale pages |
| living-organization.css | 27.0 KB | 21 | 147 | 5 | 6 | homepage only |
| signature.css | 18.3 KB | 5 | 42 | 0 | 5 | locale + shared |
| silver-bullet.css | 18.7 KB | 0 | 0 | 0 | 2 | locale |
| site-polish.css | 19.6 KB | 0 | 25 | 0 | 7 | locale + shared |
| exec.css | 31.4 KB | 14 | 18 | 3 | 9 | /meet-majid |
| header-v2, home-v2, home-guide, mind-evidence, Footer.module | 23.1 KB | 0 | 1 | 6 | 11 | as named |

Findings (Observed unless marked):

- Three layouts carry three different stylesheet sets: [locale] imports 8 files, (shared) imports 4, (exec) imports 1.
  The homepage loads **6 stylesheets and 14 script chunks**; shared first-load JS is 87.4 kB.
- The design language is **layered by accretion** ("v2", "polish", "signature", "silver-bullet", "living"): each layer
  overrides the previous one instead of replacing it. globals.css alone has ~1,692 rule blocks.
- 1,426 var() uses in globals.css mean a token-level re-theme is feasible: flipping the ~40 colour tokens in
  :root re-colours most components without touching them (Inferred).
- 147 hard-coded colours live in the homepage-only file, 144 more in globals.css; they will not follow a token flip.

## 3. Design tokens in production

| Token group | Production value | Note |
| --- | --- | --- |
| Canvas / surface | #f5f1e9 ivory / #fffdf8 / #f9f5ee | light theme, warm paper |
| Ink / muted | #29242a / #6c6065 / #62535b | |
| Brand, action | #542b3a burgundy; hover #3c1c29; text on action #f5f1e9 | also the favicon's field colour |
| Decorative | celadon #e7c5a6, copper #ab5836, warm #884329 | sand / copper accents |
| Status | success #1f5c45, error #8c3a2b, warning #884329 | |
| Borders | #d9cfc4 / #bdada4 / #e6ddd2 | |
| Dark side (already in tokens) | surface-dark #241a23, inverse-fg #faf3e8, inverse-muted #cbbebc, code-border #61434e | used for code blocks and dark cards |
| Radii / shadows | 12 / 18 / 8 px; inset + drop shadows | card-based look |
| Layout | max 1200 / 1280 / 720 px; gutter clamp(1rem, 3vw, 2.5rem); header 72 px | |
| Fonts | Inter Variable (latin, 48 KB), JetBrains Mono Variable (31 KB), Estedad Variable (FA, 121 KB) — all self-hosted, font-display: swap; 2 extra faces in exec.css | |
| Type scale | hero clamp(2.5rem → 4.75rem); h1 2 → 3.5rem; h2 1.75 → 2.5rem; h3 1.375 → 1.75rem; body 1 → 1.125rem / 1.65; support 0.875rem | |
| Homepage-only tokens | --lo-serif: Georgia, 'Times New Roman', serif; display clamp(54 → 88px) weight 400; heading clamp(38 → 64px) | the only serif on the site |
| Viewport meta | theme-color #f5f1e9 / color-scheme light on inner pages; #080b09 / dark on the homepage | two schemes declared in one site |

## 4. The homepage as shipped (the previous attempt) and why it fell short

The hero is an AI-generated photograph of a tree (design/living-organization/ART_DIRECTION.md), exported as
5 WebP variants (largest 204.8 KB, mobile 63–145 KB), placed on the right with the copy on the left, a system
serif headline, and an SVG overlay of seven paths + seven buttons aligned to the artwork.

Measured against the reference (same browser, same viewport, pixel statistics):

| Metric | Reference hero | Production hero | Gap | Badge |
| --- | ---: | ---: | --- | --- |
| Pure black share of the frame (lum < 8/255) | 94.5 % | 1.7 % | no true void; a grey-green haze everywhere | Observed |
| Lit pixels (lum > 20/255) | 4.34 % | 19.66 % | 4.5× more visual noise | Observed |
| Mean luminance (/255) | 4.52 | 24.46 | 5.4× brighter stage | Observed |
| Pixels above mid-grey (> 128) | 0.83 % | 4.03 % | | Observed |
| Edge energy, Sobel mean / p95 | 5.47 / 43.0 | 4.55 / 19.5 | reference: few, sharp highlights in void; production: diffuse low-contrast texture | Observed |
| Dominant colours of lit pixels | neutral greys #272727 … #c9c9c9 + one green | #171a16, #272b26, #3f433d (moss haze) + cream #c4ceb9/#e6e8e3 | | Observed |
| Medium | real-time generative scene (WebGL, procedural) | static photograph | different artistic technique | Observed |
| Composition | product UI inside the scene; controls anchored to scene nodes | text column left, picture right, overlay | | Observed |
| Headline type | sans, 18 px, lives in the composer | Georgia serif, 54–88 px | not the site's type family | Observed |

Why it reads as below the reference (each point is backed by the table above or the token scan):

1. **Wrong medium.** The reference is a living drawing rendered from code; a photograph under a dark overlay is the
   "dark overlay on a stock image" convention, which the brief explicitly rules out.
2. **No void.** With 1.7 % true black the page has no depth: the haze lifts the whole frame to a muddy mid-tone,
   so the tree, the type and the UI sit on one flat plane.
3. **Two identities.** The homepage speaks moss-green/cream serif (Georgia); 93 % of all text on the site sits on
   ivory surfaces in Inter with a burgundy accent (text-on-light: about 86 %, services 89 %, solutions 85–94 %,
   insights 94–96 %, simulator 98 %). Header, footer and every inner page belong to the other identity, so the
   homepage reads as a separate microsite.
4. **The tree is an illustration, not the system.** It is decoration beside the copy; the seven layers are
   buttons drawn over a picture rather than nodes of the organization the page is about.
5. **Detail is texture, not structure.** Sobel p95 of 19.5 vs 43.0: the photograph has no crisp highlights, so
   nothing in the frame leads the eye.

## 5. Page families on the current site

| Family | Templates | Look today | Badge |
| --- | --- | --- | --- |
| Marketing home | / | dark moss scene, serif display, 6 stylesheets | Observed |
| Solutions | index, finder, 80 detail pages | ivory cards, filters, long detail pages (median height 5,034 px site-wide) | Observed |
| Insights | index, 40 articles, 10 book notes, 5 topics, author, methodology, stack | editorial ivory, cards, 3 type sizes | Observed |
| System & approach | system, method, explore, lab, proof, services | mixed: light sections with dark code panels | Observed |
| Simulator | /mind/flows, /explore, homepage launcher (OrgSimulator.tsx, 1,902 lines) | light panels, coloured status chips | Observed |
| Company | about, leadership, contact, privacy, mind | ivory | Observed |
| Shared/exec | journey, notes (10), profile, resume, work (4), open-source, engineering, meet-majid, admin | own stylesheet, separate header, 2 private fonts | Observed |

## 6. Automated baseline scan (scripts/redesign/site_capture.py)

Protocol: every one of the 213 HTML pages loaded in Chromium at 1440×900 and 390×844, scrolled through, then
measured. Local server, 6 parallel workers — load-timing numbers are therefore indicative only.

| Check | 1440×900 | 390×844 | Gate for the redesign |
| --- | ---: | ---: | --- |
| Pages loaded, HTTP 200, no capture error | 213 / 213 | 213 / 213 | 213 / 213 |
| Horizontal overflow | 0 pages | 0 pages | 0 pages |
| Console errors | 22 shared routes only¹ | same | 0 on every route in the preview |
| Text nodes contrast-checked | 30,496 | 28,064 | all |
| Text nodes below their WCAG ratio | 103 on 51 pages | 119 on 51 pages | 0 |
| Text on light backgrounds | 28,379 (93.0 %) | 26,459 (94.3 %) | unified system (dark) — reported, not gated |
| Interactive targets smaller than 24 px | 779 of 11,207 (6.9 %) | 493 of 9,790 (5.0 %) | 0 without the spacing exception |
| Pages with a skipped heading level | 34 | 34 | 0 |
| Pages without exactly one H1 | 0 | 0 | 0 |
| Images without alt | 0 | 0 | 0 |
| Text nodes still faded after scroll | 25 | 34 | 0 |
| Document height, median / max | 5,034 / 16,318 px | 6,871 / 21,130 px | reported |
| CLS > 0.1 (scroll-contaminated²) | 2 pages (contact 0.188 / 0.176) | 19 pages (0.14–0.18) | ≤ 0.1 measured cleanly |
| LCP (scroll-contaminated²) | p50 476 ms, p90 1,532 ms | p50 428 ms, p90 1,784 ms | ≤ 2.5 s measured cleanly |
| Requests / transfer, median | 57 / 591 KB | 59 / 593 KB | not heavier than baseline |
| Heaviest pages | /fa/lab 1,097 KB; /fa/solutions 969 KB in 130 requests | /fa/lab 1,099 KB; /fa/solutions 971 KB | |

¹ Local-preview artefact: the middleware redirects a prefetch of "/" to the canonical production origin, which the
browser blocks cross-origin. Does not occur in production; the preview needs a preview-origin override.
² The scan auto-scrolls, which promotes lazy images to LCP candidates and loads them late; a separate clean run
(no scrolling, one worker) is the protocol used for the performance report.

Worst contrast offenders (Observed): ivory text on a pale chip in the simulator ("CEO" 1.14:1, both locales),
dark text on the dark code panel in /mind (1.11:1), the "ins-meta-dot" separator (1.04:1), /en/system (8 nodes),
/en/explore (6). Small-target hot spots: /en/solutions (37 of 160), insight articles (21–24 of ~80–99).

## 7. What must survive the redesign unchanged

Copy in EN and FA (headlines, CTAs, nav labels, articles, simulator text), every public URL and redirect, API
contracts (/api/lead, /api/public-mind/chat, /api/admin/requests, /api/lab/status), the simulator engine and its
four scenarios, analytics event names (solutions_view, insight_read, mind_session_start, mind_session_complete,
contact_click, meet_majid_view) and parameters, SEO output (titles, descriptions, canonical, hreflang, Open Graph,
JSON-LD, sitemap.xml with 119 URLs, robots.txt, feeds), the locale cookie, the noindex header on /meet-majid,
fonts' licences (Inter, JetBrains Mono, Estedad OFL), and the deployment scripts.
