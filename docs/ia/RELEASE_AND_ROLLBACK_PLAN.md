# RELEASE_AND_ROLLBACK_PLAN.md

Status: **release-ready candidate, NOT deployed.** The active profile is `generic / local_only / prod:no`; production deployment requires an explicit owner instruction. Nothing in this branch touches the server.

## Artifact

| Item | Value |
| --- | --- |
| Branch / commits | `refactor/ia-content-system-20261129` · `0bcefe5` (shell, model, homepage, shared tree, SEO, analytics, evidence copy) · `dca0057` (solutions catalog, finder, detail) · docs commit (this set) |
| Base | `main` 690478f (= production build of e03f500, tag `release/living-system-20261129`) |
| Build | `npx next build` (Next 14.2.18), 293 HTML routes, no new dependencies, lockfile unchanged |
| Proposed tag after merge | `release/ia-content-system-20261130` |

## Gates (all must be green before any deploy)

| Gate | Command (cwd = repo root) | Required | Result 2026-11-30 |
| --- | --- | --- | --- |
| Types | `npx tsc --noEmit -p tsconfig.json` | exit 0 | ✅ exit 0 |
| Unit / content tests | `node --import tsx --test test/*.test.ts` | 0 fail | ✅ 191 / 191 |
| Content freeze | `python scripts/ia/content_freeze.py --base 690478f` | only the 7 documented corrections | ✅ 7 (all logged in EVIDENCE_CONSISTENCY_AUDIT / migration matrix M11–M14) |
| Build | `npx next build` | exit 0 | see E2E_VERIFICATION_REPORT.md |
| Link audit (after) | `python scripts/ia/link_audit.py --base http://127.0.0.1:4400 --routes docs/ia/audit/routes.json --out captures-ia/link_audit_after.json` | 0 broken | see E2E_VERIFICATION_REPORT.md |
| Lint | `npx next lint` | no new warnings | see report |
| Visual | `python scripts/ia/shots.py --base http://127.0.0.1:4400 --phase after` | 5 viewports, no overflow / clipped content | see BEFORE_AFTER_VISUAL_REPORT.md |
| Performance | `scripts/ia/_perf_after.json` vs `_perf_before.json` | no regression > 10 % on LCP | see report |

## Deploy procedure (owner-authorized only)

1. Merge the branch into `main` (fast-forward or merge commit), push `origin/main`, tag `release/ia-content-system-20261130`.
2. `python scripts/public_deploy.py` (prompts for the SSH password). The script pulls `main` on 171.22.24.45, runs `npm ci` and `next build` on the VPS (961 MB / 1 vCPU, 2 GB swap `/qv-build-swap`, `NODE_OPTIONS=--max-old-space-size=700`), then restarts the service. Expect ~5–8 minutes of build; the previous build keeps serving until the restart (nginx → next start).
3. Post-deploy checks (2 minutes):

```powershell
$base = 'https://quantiviq.xyz'
foreach ($p in '/en','/fa','/en/solutions?domain=commerce','/en/solutions/find?domain=commerce','/en/system','/en/explore','/en/leadership','/fa/leadership','/work','/notes','/en/contact','/sitemap.xml','/robots.txt') {
  "{0,-40} {1}" -f $p, (Invoke-WebRequest -Uri ($base + $p) -MaximumRedirection 5 -UseBasicParsing).StatusCode }
# redirects
foreach ($p in '/insights','/solutions','/mind','/leadership','/explore') {
  "{0,-40} {1} -> {2}" -f $p, (Invoke-WebRequest -Uri ($base + $p) -MaximumRedirection 0 -SkipHttpErrorCheck -UseBasicParsing).StatusCode, '' }
# Umami present on a shared-tree page, absent from admin inbox index
(Invoke-WebRequest ($base + '/work') -UseBasicParsing).Content -match 'umami'
(Invoke-WebRequest ($base + '/admin/requests') -UseBasicParsing).Content -match 'noindex'
```

4. Record the release (date, commits, deploy duration, incidents) in `docs` like the 2026-11-29 record.

## Rollback

| Scenario | Action | Time |
| --- | --- | --- |
| Build fails on the VPS (OOM, lock drift) | Service untouched (build happens before restart); inspect `journalctl`, re-run with the swap + `NODE_OPTIONS` settings from the 2026-11-29 incident record | 0 min downtime |
| Site up but a regression is found (broken journey, wrong copy) | `git revert dca0057 0bcefe5` on `main` → push → `public_deploy.py`; or on the VPS `git checkout release/living-system-20261129` + rebuild | ~10 min (rebuild) |
| Critical: 5xx after restart | On the VPS: `git checkout release/living-system-20261129 && npm ci && npm run build && systemctl restart <service>` (nginx keeps serving the static error page meanwhile) | ~10 min |
| Analytics only (event noise) | No rollback needed: events are allowlisted and additive; disable in Umami | 0 |

Data safety: no migrations, no schema changes, no changes to `/api/lead` storage (jsonl + outbox) or the admin inbox contract. Leads submitted during the deploy window are stored on disk regardless of the build.

## Known risks carried into release

- VPS build memory: mitigated by swap + heap cap (2026-11-29 incident). `public_deploy.py` still lacks a fail-before-restart check (follow-up, not in this branch).
- New navigation on every page: Umami `nav_group_open` will show the new group keys; dashboards filtering on old keys (`insights`, `services`) need the new keys (`knowledge`, `approach`).
- Redirect additions (5 hubs) are additive 308s; no existing URL changes.
