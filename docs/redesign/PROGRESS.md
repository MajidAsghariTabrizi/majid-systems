# Redesign progress checkpoint

Durable resume record for the QUANTIVIQ — FULL WEBSITE INTEGRATED REDESIGN mission.
(uh_checkpoint / uh_mission fail in this session with EPERM on C:\Windows\System32\.uharness —
classified ENVIRONMENT_ERROR; this file is the fallback record. Repo: D:\PycharmProjects\github-work\majid-systems.)

| Field | Value |
| --- | --- |
| Objective | Full EN+FA visual redesign of quantiviq.xyz as an isolated preview for owner approval; zero copy changes; no production deploy; no merge; no push |
| Phase | P1–P6 done — committed `935b840` on the branch (local, not pushed) · **awaiting owner visual acceptance on the isolated preview** |
| Base commit | `af1eefe` (checkpoint/pre-redesign-20261129); production unchanged |
| Redesign branch | `redesign/quantiviq-living-system-20261129` @ `935b840` (local, not pushed, not merged) |
| Preview | `http://127.0.0.1:4312` — production build, `QV_PREVIEW_ORIGIN=1`, analytics ID unset (background job pwsh-60). Restart from the repo: `$env:QV_PREVIEW_ORIGIN='1'; npm run start -- -p 4312` |
| Constraint | Session model cannot read images (verified). Visual evidence = computed styles + pixel probes (`scripts/redesign/image_probe.py`, `scene_metrics.py`). |
| Verify | `cd D:\PycharmProjects\github-work\majid-systems; node --import tsx --test test/*.test.ts` → 167 pass · `python scripts\redesign\home_probe.py --base http://127.0.0.1:4312` → sceneLive true, scrollW == vw |
| Last run | 2026-11-29 — final build: 246 page-loads 0 errors/overflow; axe 0 contrast; content gate 205/213 identical (8 = GitHub build-time data + useId); LCP ≤ 0.93 s @4× CPU; tests 167/167 |

## Decisions so far
- Tree medium = real-time generative line-tree (WebGL2, no deps) + poster rendered from the same engine; concept A "strata" shipped, B "lattice" alternative, C "stroke" rejected (`HERO_CONCEPT_COMPARISON.md`).
- Design system = 5 files in `src/app/design-system/` loaded last; legacy names re-bound; 192 in-place colour replacements.
- Content freeze: no CSS `text-transform: uppercase` on legacy copy (only the homepage eyebrows, which were uppercase before); homepage keeps hiding the header CTA, the Mind dock and the loop-return line; `.lo-layer-status` is block-level (own line, as before).
- Middleware: `QV_PREVIEW_ORIGIN=1` keeps redirect targets on the request origin (preview only; default unchanged).
- Contact CLS (0.18–0.56) is pre-existing: the lead form renders from a `<template>` after hydration (same shift in the baseline at 8× CPU).
- Do NOT lose the WebGL context in `destroy()` (React StrictMode remounts on the same canvas).
- Commit stages only redesign paths (the repo has unrelated untracked files).

## Next action
Owner reviews `http://127.0.0.1:4312`. On approval: merge locally, tag, `release-backup.py`, `public_deploy.py` per `DEPLOYMENT_AND_ROLLBACK.md`. Follow-ups: contact form CLS (SSR the form), 3 pre-existing axe structural rules (nested-interactive, scrollable-region-focusable, target-size), delete `public/images/living-organization/*` (575 KB, unreferenced).
