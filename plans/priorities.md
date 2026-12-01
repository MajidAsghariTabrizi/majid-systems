# The Living Organization — evidence merge

## Homepage first impression — 1 December 2026

The user requested an immersive, clearly interactive opening experience, with Darkwoods as a visual reference. Read-only layout review identified the fixed copy column, undersized tree and mobile ordering; geometry review identified the very slow ambient light and recommended a separate activation signal. Root implemented a larger normalized tree stage, explicit 2.2-second signals, real connection highlights, fine-pointer response, related-layer navigation and a tree-first mobile sequence. Independent final review verified all seven paths remain on emitted branches and found two repaired lifecycle/CSS pause details. Existing site sections and route content are retained. Evidence: `docs/living-organization/HERO_EXPERIENCE_20261201.md`.

## Homepage symbol — 30 November 2026

The user requested only the homepage tree's size, style and animation. Read-only geometry and layout audits identified detached endpoints, duplicate joint sprites, a reduced-motion initialization bug, tearing branch sway, mismatched Persian fallback mirroring and an overlapping inspector. Root corrected the shared coordinate projection, fixed the animation clock and motion setters, refined responsive placement and regenerated the posters. The independent final geometry review found no blocking defect: all seven path endpoints match their anchors, the 17,472 segments remain in bounds, and 1,294 redundant sprites were removed. Verification: 195 tests passed, typecheck and optimized build passed, and real-browser canvas hashes prove running motion and exact pause freezing. See `docs/living-organization/HERO_SYMBOL_20261130.md`.

Updated 28 November 2026. Root is the only repository writer; delegated reviews were read-only.

## Completed priorities

1. **Original identity and bounded claims.** Real-browser Darkwoods inspection identified WebGL2 / Three.js r186. The implementation uses original generated artwork, CSS atmosphere and a hand-authored SVG. Copy qualifies the operating-model thesis, personal Brain instance and conceptual tool mappings. Evidence: `docs/living-organization/IMPLEMENTATION_REPORT.md`, `design/living-organization/ART_DIRECTION.md`, `src/content/living-organization.ts`.
2. **Preserve the complete experience.** Architecture review identified `ExploreExperience` as the full simulator shell. It is reused lazily, preserving all scenarios, sources, gates and transcript. Evidence: `src/components/living/LivingSimulator.tsx`, `src/components/explore/ExploreExperience.tsx`, browser results in `docs/living-organization/evidence/`.
3. **Native Persian and stable geometry.** Copy review was merged into EN/FA content. The measured mobile font-swap shift was repaired through reserved scene geometry and font preloading. Final local LCP1.448–1.560s / CLS0. Evidence: final metrics and viewport JSON.
4. **Independent visual review.** Both languages reviewed at six requested layout sizes. An apparent Persian paragraph edge was checked against per-word DOM Range bounds; no overflow was present. Four native screenshot heights differ slightly from layout viewport heights; the report discloses this without altering screenshots.
5. **Protect production.** Read-only deployment inspection confirmed the existing live commit/build and unchanged protected configuration. No deployment was performed. Local checkpoint and feature branch exist.

## Production completion

The user explicitly approved deployment. Read-only release review found no package/config/API changes or CI deployment blockers. The approved single commit was isolated from unrelated local documentation and deployed as `e2eb66e3aab37117dacfdfb025b2a6921bc95e8e` using the established prepare/activate workflow. The live service, protected configuration,13public routes,25assets and mobile simulator/menu smoke checks passed. Temporary build swap was safely removed. Evidence and the retained recovery point are recorded in `docs/living-organization/DEPLOYMENT_RECEIPT.md`. No required work remains for this approved release.

## Follow-up tree UI correction

The user requested consistent EN/FA typography and motion, with controls directly on the tree. Two read-only source reviews identified mismatched image/path registration, separate SVG disclosures, an off-grid footer, independent pause state, brittle mobile spacers and mobile-menu contrast. Root implemented a shared spatial scene and page motion policy. Both reviews confirmed the crop projection, native controls and shared pause design; the preload mismatch and variable inspector height were corrected. See `docs/living-organization/TREE_UI_REFINEMENT.md` for the implementation and verification evidence.

## Validation boundaries

167 existing tests passed, typecheck/build passed, 292 public pages returned200, and browser regression controls passed. Performance measurements are unthrottled single-navigation lab samples; limited Event Timing is not field INP. Analytics ingestion and backend submissions were intentionally not executed in this isolated preview; their code was preserved.
