# Homepage tree symbol refinement — 30 November 2026

The user approved the current site and requested a focused correction to the homepage tree's proportions, styling and motion. The existing Strata identity, site copy, information architecture, navigation and other pages are retained.

## Changes

- Fit the complete 3:4 tree plane into the available desktop stage, with the inspector in normal flow. Remove the fixed bottom spacer that obscured roots and persisted on mobile.
- Give the canopy more vertical presence, shorten the bare trunk and broaden the roots. Project the same coordinates onto lines, nodes, layer anchors and light paths.
- Keep branches fixed and connected; animate subtle breathing and light along their actual curved paths. Eliminate independently displaced endpoints and the poster-to-empty-growth transition.
- Remove 1,294 duplicate joint sprites and repair detached tips, reducing the overly bright canopy without changing its branching identity.
- Separate the operating-system reduced-motion preference from visibility and user pause. Forward preference changes to the live renderer, freeze its accumulated clock on pause, and cap drawing at 30fps. Resume from the same phase rather than catching up to wall time.
- Keep all seven controls attached by their dots, with 44px targets and smaller visual capsules. Mirror the canvas, static poster and anchors consistently in Persian.
- Turn the longest English label inward on narrow screens so it stays inside the viewport while its dot remains on the same branch tip.
- Regenerate both WebP posters from the actual renderer and use matching responsive image candidates for the existing preload.

## Verification

- `npm test`: 195 passing, zero failures, including three geometry regression tests in `test/living-scene.test.ts`.
- `npm run typecheck`: passed. `npm run build`: passed, all 223 static pages generated. Existing lint warnings remain; the local parallel prerender cache reported nonfatal Windows EBUSY writes.
- Real-browser desktop EN and mobile FA checks confirm a complete tree, separated labels and unobscured roots. Seven layer anchors and light-path endpoints match the branches; all geometry remains inside its plane.
- Real WebGL harness: 17,472 segments / 2,696 nodes, no GL error. Pause preserves both frame count and elapsed time; resume advances from the retained phase. Reduced motion stops the clock.
- Actual homepage canvas hashes changed during running motion (3662251694 → 388871380), then remained identical across 18 animation frames while paused (4215967517 → 4215967517). This also verifies the React-to-renderer preference/pause wiring.
- Independent read-only geometry and layout reviews were merged. The final geometry review found no blocking issue. The pre-existing disposable WebGL capability probe is a possible future cleanup, outside this focused change.

Local browser screenshots and raw proof are retained in the dated `symbol-20261130` visualization folder. Production activation uses the existing SHA-pinned prepare/activate helper with protected configuration checks and a retained previous build.
