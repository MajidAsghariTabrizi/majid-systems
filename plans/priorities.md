# The Living Organization — evidence merge

Updated 28 November 2026. Root is the only repository writer; delegated reviews were read-only.

## Completed priorities

1. **Original identity and bounded claims.** Real-browser Darkwoods inspection identified WebGL2 / Three.js r186. The implementation uses original generated artwork, CSS atmosphere and a hand-authored SVG. Copy qualifies the operating-model thesis, personal Brain instance and conceptual tool mappings. Evidence: `docs/living-organization/IMPLEMENTATION_REPORT.md`, `design/living-organization/ART_DIRECTION.md`, `src/content/living-organization.ts`.
2. **Preserve the complete experience.** Architecture review identified `ExploreExperience` as the full simulator shell. It is reused lazily, preserving all scenarios, sources, gates and transcript. Evidence: `src/components/living/LivingSimulator.tsx`, `src/components/explore/ExploreExperience.tsx`, browser results in `docs/living-organization/evidence/`.
3. **Native Persian and stable geometry.** Copy review was merged into EN/FA content. The measured mobile font-swap shift was repaired through reserved scene geometry and font preloading. Final local LCP1.448–1.560s / CLS0. Evidence: final metrics and viewport JSON.
4. **Independent visual review.** Both languages reviewed at six requested layout sizes. An apparent Persian paragraph edge was checked against per-word DOM Range bounds; no overflow was present. Four native screenshot heights differ slightly from layout viewport heights; the report discloses this without altering screenshots.
5. **Protect production.** Read-only deployment inspection confirmed the existing live commit/build and unchanged protected configuration. No deployment was performed. Local checkpoint and feature branch exist.

## Pending user decision

Approve the completed preview for production under mission §13. Only after approval: re-inspect the production baseline and use the established exact-commit prepare/activate workflow.

## Validation boundaries

167 existing tests passed, typecheck/build passed,292public pages returned200, and browser regression controls passed. Performance measurements are unthrottled single-navigation lab samples; limited Event Timing is not field INP. Analytics ingestion and backend submissions were intentionally not executed in this isolated preview; their code was preserved.
