# Redesign progress checkpoint

Durable resume record for the QUANTIVIQ — FULL WEBSITE INTEGRATED REDESIGN mission.
(uh_checkpoint / uh_mission fail in this session with EPERM on C:\Windows\System32\.uharness —
classified ENVIRONMENT_ERROR; this file is the fallback record. Repo: D:\PycharmProjects\github-work\majid-systems.)

| Field | Value |
| --- | --- |
| Objective | Full EN+FA visual redesign of quantiviq.xyz as an isolated preview for owner approval; zero copy changes; no production deploy; no merge; no push |
| Phase | P1–P4 done · P5 QA + reports — **final verification running** · P6 commit + owner report |
| Base commit | `af1eefe` (checkpoint/pre-redesign-20261129); production unchanged |
| Redesign branch | `redesign/quantiviq-living-system-20261129` (local working tree; commit pending) |
| Preview | `http://127.0.0.1:4312` — production build, `QV_PREVIEW_ORIGIN=1`, `NEXT_PUBLIC_UMAMI_WEBSITE_ID` unset (background job pwsh-60). Baseline production build on `:4302` (pwsh-50) |
| Constraint | Session model cannot read images (verified). Visual evidence = computed styles + pixel probes (`scripts/redesign/image_probe.py`, `scene_metrics.py`). |
| Verify | `cd D:\PycharmProjects\github-work\majid-systems; node --import tsx --test test/*.test.ts` → 167 pass · `python scripts\redesign\home_probe.py --base http://127.0.0.1:4312` → sceneLive true, scrollW == vw |
| Last run | 2026-11-29 — build exit 0; content gate 205/213 identical before the eyebrow fix (remaining: GitHub build-time data on 5 routes, React useId suffixes) |

## Decisions so far
- Tree medium = real-time generative line-tree (WebGL2, no deps) + poster rendered from the same engine; concept A "strata" shipped, B "lattice" alternative, C "stroke" rejected (`HERO_CONCEPT_COMPARISON.md`).
- Design system = 5 files in `src/app/design-system/` loaded last; legacy names re-bound; 192 in-place colour replacements.
- Content freeze: no CSS `text-transform: uppercase` on legacy copy (only the homepage eyebrows, which were uppercase before); homepage keeps hiding the header CTA, the Mind dock and the loop-return line; `.lo-layer-status` is block-level (own line, as before).
- Middleware: `QV_PREVIEW_ORIGIN=1` keeps redirect targets on the request origin (preview only; default unchanged).
- Contact CLS (0.19–0.56) is pre-existing: the lead form renders from a `<template>` after hydration (same shift in the baseline at 8× CPU).
- Do NOT lose the WebGL context in `destroy()` (React StrictMode remounts on the same canvas).
- Commit must stage only redesign paths (repo has unrelated untracked files).

## Next action
Collect jobs pwsh-61 (content gate) and pwsh-62 (QA sweep 246 pages) → write FUNCTIONAL_REGRESSION_REPORT.md and finalize CONTENT_INTEGRITY_REPORT.md → stage: `src/**, public/scene, public/insights/heroes, scripts/redesign (no png/bundle/pycache), docs/redesign/** → commit on the branch (no push) → final owner report (STATUS line, vision-model constraint surfaced).
