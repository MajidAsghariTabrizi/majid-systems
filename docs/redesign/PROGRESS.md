# Redesign progress checkpoint

| Field | Value |
| --- | --- |
| Objective | Full EN+FA visual redesign of quantiviq.xyz; zero copy changes; production release only after owner approval |
| Phase | **RELEASED** — owner approved 2026-11-29 ("push that to the productions"); live build `bphgP7Kwuk4GKLII6y_2a` from e03f500 |
| Base commit | af1eefe (previous production) |
| Release | `main` e03f500 → tag `release/living-system-20261129` → lock fix `5f73bec`; pushed to origin; VPS at 5f73bec (source) / build of e03f500 |
| Backup | `/root/backups/pre-silver-bullet-20261129-111536` |
| Side branch | `kernel-security-docs-20261129` @ 841d21a (local main's two kernel-security docs commits that were never on origin/main — preserved, not merged) |
| Verify | `cd D:\PycharmProjects\github-work\majid-systems; node --import tsx --test test/*.test.ts` → 167 pass · live: `python scripts\redesign\live_verify.py` → 14/14 pages 200, 0 errors |
| Last run | 2026-11-29 — ~15 min outage during deploy (OOM + lock drift); fixed with 2 GB swap + lock sync; see DEPLOYMENT_AND_ROLLBACK.md ` Release record |

## Decisions so far
- Tree medium = real-time generative line-tree (WebGL2, no deps) + poster from the same engine (concept "strata").
- Design system = 5 files in `src/app/design-system/` loaded last; legacy names re-bound; 192 in-place colour replacements.
- Content freeze: no CSS `text-transform: uppercase` on legacy copy (only the homepage eyebrows, uppercase before); homepage keeps hiding header CTA, Mind dock, loop-return line; `.lo-layer-status` is block-level.
- Middleware: `QV_PREVIEW_ORIGIN=1` keeps redirect targets on the request origin (preview only; production default unchanged).
- VPS builds need swap: `/qv-build-swap` (2 GB, fstab). Lock must be synced with npm 10 (`5f73bec`).

## Next action
Follow-ups (not blocking): make `public_deploy.py` fail before `systemctl restart` and ensure swap; contact form CLS (SSR the form); 3 pre-existing axe structural rules; delete `public/images/living-organization/*` (575 KB, unreferenced); decide on `kernel-security-docs-20261129`.
