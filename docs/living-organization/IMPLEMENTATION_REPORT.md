# Quantiviq — The Living Organization

Implementation and preview review, 28 November 2026.

This is the historical preview report. Subsequent explicit approval and the completed production release are recorded in [DEPLOYMENT_RECEIPT.md](DEPLOYMENT_RECEIPT.md).

**Status: implemented on a feature branch; awaiting design approval. Production has not been deployed.**

## Review the preview

- English: http://127.0.0.1:4317/en
- Persian: http://127.0.0.1:4317/fa
- Repository: `D:\PycharmProjects\github-work\majid-systems`
- Branch: `feature/living-organization-20261128`
- Local rollback checkpoint: `checkpoint/pre-living-organization-20261128`
- Checkpoint SHA: `841d21aaa9b825914f27bb7b3ed4d420159cb7e3`

The optimized Next.js server is isolated on loopback port 4317. These links work on the review computer. Use the explicit locale paths: the existing production middleware intentionally redirects the bare root and some legacy routes to the canonical live site. No production environment file was loaded, no contact form was submitted, and no real business action was executed during review.

## Reference investigation

The live [Darkwoods homepage](https://darkwoods.ai/) was opened and inspected in the real browser before implementation. Desktop and mobile reference captures are in `evidence/`. Runtime inspection identified a **WebGL2 canvas carrying `data-engine="three.js r186"`** in the hero. The hero was not assumed to be a static image or video. A separate director section contained video; that was distinct from the hero. See [renderer evidence](evidence/reference-renderer.json).

The useful principles were the organic silhouette, deliberate dark negative space, directional light, restrained navigation, minimal competing interface elements and a quieter mobile composition. The reference's artwork, code, branding, exact composition and positioning were not reused.

The Quantiviq interpretation uses one original monumental, weathered tree and a continuous editorial journey. Charcoal and forest shadows support pale moss typography and controls. Roots represent memory, the trunk represents coordination, and branches represent capabilities. A hand-authored anatomy diagram makes that metaphor inspectable.

## What was implemented

The EN/FA homepage now contains seven chapters:

1. Cinematic hero: “Organizations should think. Not just operate.”
2. Intelligence needs structure: shared context, authority and feedback.
3. Interactive anatomy: organizational design, workflows, runtime, router, brain, tools, evaluation and learning.
4. Structure to execution: the existing seven-step signal-to-learning flow.
5. The complete existing simulator, opened on intent in a full-screen native dialog.
6. Organizational intelligence: memory, permission and evaluated learning.
7. Cinematic closing with a simulator link and a real contact route.

The homepage header is restrained on desktop. The mobile menu still exposes the complete site. Evidence links lead to existing system, workflow, proof, method and router pages. The full site footer remains available. The floating Mind dock is hidden on the homepage only; Mind remains accessible through the navigation and footer.

Persian uses independent right-to-left composition, the existing self-hosted Estedad font, joined-script typography without tracking, native wording and mirrored text-free imagery. English uses an editorial system serif for display text and the existing Inter font for interface text.

Copy distinguishes the organizational operating model from the maturity of its individual primitives. The personal Brain instance, documented engineering components and conceptual architecture options are qualified. The homepage does not claim a fully integrated enterprise deployment or invented business results.

## Original artwork and motion

- Original master: [living-tree-master.png](../../design/living-organization/living-tree-master.png), 1536 × 1024.
- Provenance and generation prompt: [ART_DIRECTION.md](../../design/living-organization/ART_DIRECTION.md).
- Dimensions, byte sizes and SHA-256 receipts: [asset-manifest.json](../../design/living-organization/asset-manifest.json).
- Reproducible derivatives: `python scripts/prepare-living-assets.py`.
- Five responsive WebP derivatives: approximately 44–205 KB each; the 480px mobile source is 63 KB.

The tree image supplies the detail and texture without a WebGL dependency. Two low-opacity CSS mist layers and two restrained SVG sap paths create quiet movement. Fine-pointer parallax is limited to nine horizontal and six vertical pixels and schedules work only after pointer input. There is no continuous JavaScript scene loop on the homepage.

Motion pauses offscreen and in hidden documents. Visitors can pause it explicitly. Reduced-motion preferences disable the mist, sap, loading-ring animation and parallax. The semantic picture, text, links and native anatomy disclosures remain usable without atmospheric effects. The simulator links retain a real dedicated-route fallback when JavaScript is unavailable or a visitor uses a modified click.

## Simulator preservation

`LivingSimulator` dynamically imports the existing complete `ExploreExperience` after user intent. It preserves all four scenarios, role lenses, the existing engine and its comparison/map controls, replay/reset, source drawers, human approval/rejection/evidence choices and static transcript.

The native modal manages focus, background inertness, Escape and scroll isolation. Closing restores focus without scrolling the homepage. The existing simulator scroll listener now captures nested scrolling so the same engine responds inside the isolated dialog. The standalone `/en/explore#simulator` and `/fa/explore#simulator` experiences remain available. A previously duplicated `simulator` wrapper ID was removed; the engine's anchor remains.

No simulator timing constants, scenario data, business outcomes or analytics event names were replaced.

## Validation

| Check | Result |
| --- | --- |
| Existing automated suite | 167 passed, 0 failed |
| TypeScript | `npm run typecheck` passed |
| Optimized build | `npm run build` passed; 223 prerendered pages |
| Whitespace validation | `git diff --check` passed |
| Public page scan | 292 pages returned 200 with HTML and a title; zero failures |
| EN/FA viewport matrix | All six requested layout viewports reviewed in each language |
| Structure | One H1, seven chapters, loaded hero and no document overflow in all 12 checks |
| Browser console | No errors or warnings observed in the clean production preview |
| Mobile menu | EN/FA open/close; Escape and focus return verified |
| Language switch | English to Persian homepage, RTL verified |
| Anatomy | All seven native disclosures opened; evidence destinations preserved |
| Simulator | All four scenario selections, different human outcomes, source drawer, transcript, visible playback progression, replay, reset and modal recovery verified |
| Reduced motion | Atmospheric animation names became `none`; image transform became `none` |
| Theme isolation | Persian solutions retained its existing mineral background after leaving the homepage |

The build reports existing React hook warnings in Lab, Mind evidence, OrgSimulator and SolutionsBrowser. No new build error or living-component lint warning remains. Backend submissions, account flows and a real analytics ingestion event were not exercised in this local preview; their implementation and configuration were left unchanged.

The initial mobile load exposed a font-swap shift of 0.184. The hero content now reserves the full scene before the font arrives, and the English font is preloaded. The final mobile sample measured CLS 0. Earlier diagnostic metrics are superseded by `preview-lab-metrics-final.json`.

Evidence:

- [Public route scan](evidence/preview-route-scan.json)
- [Viewport layout checks](evidence/viewport-audit-final.json)
- [Browser interaction results](evidence/functional-browser-results.json)
- [Limited Event Timing samples](evidence/interaction-samples.json)

## Performance comparison

Measured in the same Chromium browser with cache disabled and no network or CPU throttling. The baseline came from the existing live site; the new build ran on loopback. Buffered browser PerformanceObservers recorded LCP, layout shifts and long tasks. These are individual local lab samples, not field Core Web Vitals, a controlled production benchmark or a Lighthouse score.

| Locale / viewport | Live LCP | Preview LCP | Live CLS | Preview CLS | Live resource transfer | Preview resource transfer |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| EN, 1440 × 900 | 1.980 s | 1.528 s | 0.00049 | 0 | 467,366 B | 534,456 B |
| FA, 1440 × 900 | 1.156 s | 1.560 s | 0 | 0 | 541,806 B | 608,714 B |
| EN, 390 × 844 | 0.984 s | 1.448 s | 0.00008 | 0 | 368,860 B | 377,998 B |
| FA, 390 × 844 | 1.284 s | 1.460 s | 0 | 0 | 443,373 B | 450,666 B |

All four preview samples met the requested LCP <2.5s and CLS <0.1 targets in this environment. The artwork increases overall resource transfer by about 1.6–14.4%; it does not make every sample faster. The Next.js first-load JavaScript estimate decreases from the previous 140 KB to **106 KB**. This JavaScript figure is distinct from total resource transfer.

Final navigation long-task blocking sums were 36/38 ms on desktop and 0/0 ms on mobile. Representative Persian menu, Escape, simulator-entry and scenario interactions produced observed Event Timing durations of 32–56 ms. This small sample supports responsiveness during review; **it does not establish production or field INP**. Production mobile network/CPU performance should be checked after an approved deployment.

Raw [baseline](evidence/baseline-live-metrics.json) and [final preview metrics](evidence/preview-lab-metrics-final.json) are included.

## Visual review and screenshots

Both languages were tested at 1920 × 1080, 1440 × 900, 1280 × 800, 768 × 1024, 390 × 844 and 360 × 800. Typography, contrast, composition, the primary actions and navigation were inspected in the real browser. The mobile primary actions remain reachable in the opening scene. At 360px the hero is allowed to grow slightly beyond one viewport rather than overlap its text and actions.

The native in-app browser capture API scales images when its scrollbar gutter is present. Final captures therefore used temporary DevTools scrollbar hiding, restored after capture. Eight files match the requested pixel dimensions exactly. Its native capture returned 1920 × 1061 for the two 1920 × 1080 layout viewports and 390 × 843 for the two 390 × 844 layout viewports. The layout viewports themselves were verified at the requested dimensions. Images were not resized or padded to disguise this capture limitation. See [actual capture dimensions](evidence/screenshot-dimensions.json).

| Layout viewport | English | Persian |
| --- | --- | --- |
| 1920 × 1080 | [Screenshot](evidence/preview-en-1920x1080.jpg) | [Screenshot](evidence/preview-fa-1920x1080.jpg) |
| 1440 × 900 | [Screenshot](evidence/preview-en-1440x900.jpg) | [Screenshot](evidence/preview-fa-1440x900.jpg) |
| 1280 × 800 | [Screenshot](evidence/preview-en-1280x800.jpg) | [Screenshot](evidence/preview-fa-1280x800.jpg) |
| 768 × 1024 | [Screenshot](evidence/preview-en-768x1024.jpg) | [Screenshot](evidence/preview-fa-768x1024.jpg) |
| 390 × 844 | [Screenshot](evidence/preview-en-390x844.jpg) | [Screenshot](evidence/preview-fa-390x844.jpg) |
| 360 × 800 | [Screenshot](evidence/preview-en-360x800.jpg) | [Screenshot](evidence/preview-fa-360x800.jpg) |

An independent visual reviewer flagged the apparent Persian 360px paragraph edge in the native screenshot. DOM Range inspection confirmed all rendered text bounds stayed inside its 22px gutter: the paragraph was 316px wide with matching scroll width, and the leftmost text rectangle began at x=32.24px. No overflowing paragraph was found.

## Preserved interfaces and production state

No package, lockfile, API route, analytics loader, event name, contact backend, robots file, sitemap, environment file, nginx configuration or service unit was changed for this mission. Homepage metadata generation retains the existing canonical, language alternatives and social metadata. Only the homepage viewport color scheme changes to dark.

Read-only production inspection before handoff confirmed:

- Commit: `a1f7fcb3a4905e250a8320700ff8d2a0298b5f28`.
- Build: `Hwj-sazPOSgHsdTYSmBbZ`.
- Service: active.
- Environment, nginx and effective service-unit hashes unchanged from the baseline.
- Existing server lockfile changes and environment file preserved.

No prepare/activate command, main-branch merge or production restart was performed.

## Rollback and approved deployment procedure

No production rollback is required for preview review. To leave the feature locally, first keep the feature commit, then switch to `checkpoint/pre-living-organization-20261128`. Do not use a hard reset or delete unrelated user files. Restart the local preview after rebuilding the selected revision.

After explicit production approval, use the existing focused-release workflow with the reviewed exact commit. Re-inspect the live baseline first, push/fast-forward through the established main-branch process, prepare the exact SHA in the isolated release directory, and then activate it. The helper verifies the baseline has not changed, preserves old immutable chunks and the existing server lockfile edits, and records the previous SHA, build ID and backup directory.

If activation fails, the helper automatically restores the previous build, Git state and lockfile, then checks health and protected hashes. It has no standalone `--rollback` flag. For a later manual rollback, inspect the saved `activation.json` and backup's `baseline.json`, stop only the Quantiviq service, retain the failed build for diagnosis, restore that recorded `.next` and source revision while preserving server edits, restore the recorded lockfile, restart and verify the previous build ID, routes and protected hashes. Use the actual recorded baseline at deployment time; do not assume today's production SHA is still current.

The preview server remains available for approval. **The mission's §13 requires explicit approval before production deployment.**
