# Tree UI and bilingual motion refinement

28 November 2026 — follow-up to the user's production UI review.

The live [Darkwoods reference](https://darkwoods.ai/) was revisited in the real browser. Its controls sit on the tree. The previous Quantiviq implementation used a separate SVG and side disclosures, while photo crop, sap coordinates and Persian mirroring differed. Its hero footer was also anchored outside the main content rails.

## Implemented changes

- Seven native controls now sit on the original photographic tree in both the hero and architecture chapter. The photograph, paths and controls use one coordinate plane.
- Portrait projection uses the exact original crop x=780…1463, y=0…1024. Landscape and portrait artwork retain the same physical branch/root positions in EN/FA. Only text direction changes.
- The two maps share selection. Each point updates its short hero explanation and the detailed evidence panel. Full maturity qualifications and real evidence links are preserved.
- Explanation panels reserve consistent space:165px hero and360px detailed panel. Selection does not animate height or move the page.
- English display type is capped at88px. Persian uses comparable visual hierarchy with joined script and appropriate line rhythm. The desktop hero content, actions and footer now share one layout grid. Mobile/tablet use a deliberate stacked flow with matched copy space and paired actions.
- The image edges fade into the same canvas; there is no separately moving overlay or global pointer parallax. A subtle path pulse runs within the registered tree coordinates.
- One page-level motion policy controls both tree scenes, the closing mist and the learning flow. Pause, reduced-motion preference, hidden documents and offscreen scenes are respected.
- The homepage mobile-menu primary shortcut uses dark text on its pale moss surface, restoring contrast.
- Matching responsive preload/source hints avoid fetching two different hero variants unnecessarily.

## Interaction and accessibility

Each point has a 44px minimum target, full localized accessible name, pressed state, associated unique detail region and visible focus. Enter/Space selects; arrows and Home/End move focus without automatically changing selection. There is no hover-only interaction. A no-JavaScript fallback lists all seven layers with evidence links. The full existing simulator and its dedicated routes remain unchanged.

## Verification

- 167 existing tests passed; 0 failed.
- Typecheck and optimized build passed; 223 prerendered pages. No new living-component lint warnings.
- Both languages inspected at 1920×1080, 1440×900, 1280×800, 768×1024, 390×844 and 360×800.
- No overlapping hero controls, no controls outside the viewport and no horizontal document overflow in the viewport audit.
- All seven selections synchronized both maps. Optimized-build panel heights remained exactly 165px/360px across EN/FA states at 360px.
- Reduced-motion emulation returned `animation-name:none` for both tree paths and closing mist. Shared pause returned paused animation states and removed the flow's active timer state.
- The clean optimized preview showed no browser console or hydration errors. Development hot-refresh mismatches during active source edits were superseded by this clean-build verification.
- Desktop hero heights matched 1080/900/800px at the requested desktop sizes. EN/FA action positions differed by less than 7px in those checks. Mobile prioritizes readable copy, reachable actions and a full-size interactive tree in natural document flow, so its opening chapter can extend beyond one screen.

No dependencies, API routes, contact backend, analytics event names, deployment configuration or existing environment file were changed. Production deployment uses the existing SHA-pinned prepare/activate workflow and retains a recovery build. The 1 GiB host needs private temporary build swap; it is removed after activation, with no persistent swap setting.

Screenshots and raw browser checks are retained in the local `tree-ui-20261128` review artifact directory for this chat. The earlier implementation and deployment reports remain historical records of the preceding version.
