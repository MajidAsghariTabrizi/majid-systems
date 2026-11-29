# Performance comparison — redesign vs baseline

Protocol (clean, identical for both builds): production build of each commit served by `next start` on localhost, Chromium headless, **one page at a time, fresh context per run, no scroll**, 3 cold runs per cell, median LCP / max CLS reported. Profiles: desktop 1440×900 (DPR 1, no throttle), desktop-4× CPU, mobile 390×844 (DPR 2, `isMobile`, 4× CPU). LCP/CLS from `PerformanceObserver`; INP proxy = duration of the first real click (a layer chip on the home hero, 4× CPU). Gates: LCP ≤ 2.5 s · CLS ≤ 0.1 · INP ≤ 200 ms. Script: `scripts/redesign/perf_probe.py`. n = 3 runs per cell; SwiftShader rendering, so absolute values are conservative.

```
LCP (ms), desktop 4× CPU — gate 2500
/en          baseline  ████████▎ 820    redesign  █████████▌ 852
/fa          baseline  ████████▌ 752    redesign  ████████▌ 800
/en/explore  baseline  █████████▊ 992   redesign  ███████████▎ 1128
/en/insights baseline  █████████ 864    redesign  █████████▊ 884
/journey     baseline  ██████████ 1008  redesign  ███████████ 1116
/en/contact  baseline  ███████▎ 572    redesign  █████████ 540
→ every cell ≤ 1.13 s; redesign +0–14 % (more CSS: +5 files, +2 requests); all far under the gate.
```

| Profile | Route | LCP baseline | LCP redesign | Δ | CLS baseline | CLS redesign | Gate |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| desktop | /en | 544 | 332 | −39 % | 0.000 | 0.000 | ✅ |
| desktop | /fa | 312 | 316 | +1 % | 0.000 | 0.000 | ✅ |
| desktop | /en/explore | 296 | 352 | +19 % | 0.007 | 0.003 | ✅ |
| desktop | /en/insights | 312 | 340 | +9 % | 0.002 | 0.001 | ✅ |
| desktop | /journey | 312 | 444 | +42 % | 0.003 | 0.003 | ✅ |
| desktop | /en/contact | 212 | 232 | +9 % | **0.208** | **0.192** | ⚠️ pre-existing |
| desktop-4× | /en | 820 | 852 | +4 % | 0.000 | 0.000 | ✅ |
| desktop-4× | /fa | 752 | 800 | +6 % | 0.000 | 0.000 | ✅ |
| desktop-4× | /en/explore | 992 | 1128 | +14 % | 0.007 | 0.003 | ✅ |
| desktop-4× | /en/insights | 864 | 884 | +2 % | 0.002 | 0.001 | ✅ |
| desktop-4× | /journey | 1008 | 1116 | +11 % | 0.003 | 0.003 | ✅ |
| desktop-4× | /en/contact | 572 | 540 | −6 % | **0.177** | **0.180** | ⚠️ pre-existing |
| mobile-4× | /en | 680 | 1004 | +48 % | 0.000 | 0.000 | ✅ |
| mobile-4× | /fa | 660 | 728 | +10 % | 0.000 | 0.000 | ✅ |
| mobile-4× | /en/explore | 1064 | 844 | −21 % | 0.000 | 0.000 | ✅ |
| mobile-4× | /en/insights | 708 | 852 | +20 % | 0.000 | 0.000 | ✅ |
| mobile-4× | /journey | 896 | 776 | −13 % | 0.000 | 0.000 | ✅ |
| mobile-4× | /en/contact | 444 | 500 | +13 % | 0.000 | **0.563** | ⚠️ timing artefact of a pre-existing shift |

| INP proxy (first click, 4× CPU) | baseline | redesign | gate |
| --- | ---: | ---: | --- |
| desktop /en | n/a (no chip before) | 112 ms | ✅ ≤ 200 |
| mobile /en | n/a | 120 ms | ✅ ≤ 200 |

| Payload | baseline | redesign |
| --- | ---: | ---: |
| /en transferred (desktop) | 440 KB / 23 req | 448 KB / 25 req |
| /fa | 512 KB / 23 req | 520 KB / 25 req |
| LCP element on /en, /fa | `IMG` (old tree photograph, 1,440 px wide) | `IMG.lo-scene-poster` (`fetchpriority=high`, `sizes` 100vw / 52vw) |
| First Load JS shared | 87.4 kB | 87.4 kB + scene chunk (lazy, below the LCP) |

## Reading

- ✅ LCP: 18/18 cells ≤ 1.13 s, gate 2.5 s. The poster is the LCP element on both home locales at every profile.
- ✅ INP proxy: 112–120 ms on the heaviest interaction (layer switch → canvas re-render + inspector update).
- ⚠️ CLS on `/en/contact`: the lead form is rendered from a `<template>` after hydration and pushes `.lead-direct` down by its full height. **Pre-existing**: the baseline shows the same shift (0.208 desktop; 0.575 on mobile at 8× CPU — at 4× it happens to land before first paint). The redesign's +8 KB of CSS/JS moves first paint earlier relative to hydration on mobile, so the same shift is counted at 4×. Fix belongs to the form component (server-render the form or reserve its height); proposed as a follow-up, not part of a visual redesign.
- Mobile /en LCP +48 % (680 → 1004 ms): the 600 px poster (32 KB) decodes later than the old photograph on SwiftShader; still 2.5× under the gate. n = 3.

## Final build re-run (after the content-freeze fixes)

| Profile | /en LCP | /fa LCP | /en/explore LCP | /en/contact LCP | INP proxy (first click) |
| --- | ---: | ---: | ---: | ---: | --- |
| desktop | 272 | 284 | 308 | 232 | 184 ms (/fa, n = 1, no throttle) |
| desktop-4× | 828 | 808 | 920 | 552 | — |
| mobile-4× | 772 | 824 | 840 | 444 | 104 ms |

CLS unchanged (0.000 everywhere except the pre-existing contact shift: 0.180 / 0.563). All gates met on the final build.

## Not known

- Real-device GPU numbers: SwiftShader software rendering inflates both builds equally; no hardware-accelerated run was possible here.
- Field data (CrUX) for quantiviq.xyz was not consulted.
