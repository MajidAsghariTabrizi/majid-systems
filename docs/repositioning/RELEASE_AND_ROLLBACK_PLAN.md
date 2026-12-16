# Release and rollback plan — quantiviq.xyz repositioning (2026-12-16)

Authorization: the owner's 2026-12-16 directive (`docs/repositioning/PRODUCTION_RELEASE_REPORT.md`
records it) authorises the production deployment of this branch and supersedes the earlier
"do not deploy to production" instruction for this release only. Nothing in this plan bypasses a
permission system: the deployment runs through the repository's existing release script, the
server's own backup, and the server's own rollback path.

Release artifact: **the head of branch `repositioning/master-brief-20261216`**, pushed to
`origin/main`, tagged `release/2026-12-16`. The pre-release head was `a1ad70a`; the QA doc commit in
between is `0d04a36`. The exact SHA deployed is recorded in `PRODUCTION_RELEASE_REPORT.md`.

Target: web VPS `171.22.24.45` → `/opt/majid-systems` (service `majid-systems`, port 3000),
built in a separate worktree `/opt/majid-systems-release`. **The trading VPS is never touched.**

## What is in this release — and what is not

| In | Not in |
|---|---|
| New positioning: home, services, work, insights, lab, contact (EN + FA) | No dependency change (`package.json` / `package-lock.json` untouched since `63112b2`) |
| 4 new/updated foundational articles + 21 EN / 21 FA articles total | No `next.config` / `tsconfig` / `middleware` change |
| Metadata, canonical, hreflang, OG, JSON-LD over 169 indexable pages | No new environment variable (no `process.env.*` added in `src/`) |
| Accessibility and CLS fixes (Stage 8) | No nginx change, no new route prefix, no redirect-rule change |
| 276 files, +77 603 / −1 273 since the live SHA | No database, no CRM schema change, no data migration |

URL preservation: every URL that existed stays — legacy root paths 308 to their absolute production
URL, and `/en/solutions/<slug>/request` stays `noindex` exactly as before.

## Pre-release gate (all green before the deploy started)

```
npm run typecheck              clean
npm run lint                   no new findings (2 pre-existing OrgSimulator warnings)
npm test                       217 / 217 pass
node scripts/insights-validate.mjs   ALL PASS -- 21 EN + 21 FA articles, 35 sources
npm run build                  production build ok
crawl_verify.py (169 pages)    all 11 content checks 0, overflow 0, tracker 0 missing
axe (40 + 12 + 16 views)       0 critical + 0 serious
qa_sweep (54 rows)             overflow 0, all 200
contact journey                9 / 9 PASS
```

## Step 1 — server-side backup (before anything changes)

```
python scripts/ia/release_backup.py          # creates /root/backups/pre-<ts>/ and prints BACKUP=<path>
python scripts/ia/release_backup.py --list   # confirm it exists
```

The backup holds: `HEAD-SHA.txt` (the live commit), `BUILD_ID.txt`, `service-state.txt`,
`next-build.tar.gz` (the serving `.next`), `source.tar.gz`, the nginx site configs,
`majid-systems.service.txt`, and `env-files.txt` (**names only**, no secret contents).
This is the artefact used for a manual rollback; the script's own `.next.prev-<ts>` snapshot is the
fast path.

## Step 2 — deploy (existing workflow, no new machinery)

```
git push origin repositioning/master-brief-20261216:main       # --activate requires origin/main == SHA
python scripts/ia/deploy_release.py --sha <7hex> --inspect     # read-only preflight, no mutation
python scripts/ia/deploy_release.py --sha <7hex> --prepare     # fetch + build in the worktree; prod keeps serving
python scripts/ia/deploy_release.py --sha <7hex> --activate    # swap .next, restart, health check
```

* `--inspect` reads the live SHA, service state, disk space and build worktree state without writing.
* `--prepare` clones/fetches the SHA into `/opt/majid-systems-release`, installs with
  `NODE_OPTIONS=--max-old-space-size=700`, and runs the build. **The running site is not touched**: any
  failure here is a no-op for production.
* `--activate` refuses to run unless `origin/main` is exactly the requested SHA, moves the current
  `.next` to `.next.prev-<ts>`, installs the new build, restarts `majid-systems`, and then verifies
  three things: HTTP **200** on the site, the repositioning marker `data-group="what-we-do"` in the
  HTML, and `HEAD == SHA`. **If any of the three fails it restores `.next.prev-<ts>`, restarts, and
  reports the failure.**

## Step 3 — post-deployment verification (live, read-only)

| Check | Command / method | Pass condition |
|---|---|---|
| Build identity | `curl -s https://quantiviq.xyz/en/build-id` or the `.next/BUILD_ID` the script printed | matches the prepared build |
| Live commit | `cd /opt/majid-systems && git rev-parse HEAD` | equals the deployed SHA |
| Marker | `curl -s https://quantiviq.xyz/en \| grep -c 'data-group="what-we-do"'` | ≥ 1 |
| Status codes | crawler over all 169 sitemap URLs | **0** non-200 |
| Metadata | same crawler, live host | all 11 content checks **0** |
| Browser pass | crawler with browser enabled | overflow 0, tracker present on every page, page errors 0 |
| Accessibility | `BASE=https://quantiviq.xyz node scripts/audit/stage8_axe.mjs` | 0 critical + 0 serious |
| Analytics path | `curl -s -o /dev/null -w '%{http_code}' https://quantiviq.xyz/_q/script.js` | 200 (nginx-only path; 404 locally is expected) |
| Contact endpoint | `curl -s https://quantiviq.xyz/api/lead/health` | `{"ok":true,...,"storage":"writable"}` — **read-only, no lead created** |
| TLS / nginx | `curl -sI https://quantiviq.xyz/en` | 200, no redirect loop, certificate valid |
| Server log | `journalctl -u majid-systems -n 60 --no-pager\| grep -iE 'error\|unhandled'` | no new errors |

A live crawl defect is fixed on the branch, re-gated, and redeployed with the same three commands
(new SHA). The previous `.next` is preserved for each attempt.

## Rollback

Three independent levels, fastest first.

**R1 — automatic.** `--activate` restores `.next.prev-<ts>` and restarts by itself when the health
check fails. No human action; the site is back on the previous build within seconds.

**R2 — script-level restore (minutes).**

```bash
systemctl stop majid-systems
cd /opt/majid-systems
mv .next .next.failed-$(date +%s)
mv .next.prev-<ts> .next
git checkout <previous sha>            # the SHA recorded in the backup's HEAD-SHA.txt
systemctl start majid-systems
systemctl is-active majid-systems && curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/en
```

**R3 — full restore from the pre-release backup (minutes).**

```bash
systemctl stop majid-systems
cd /opt/majid-systems && git checkout <HEAD-SHA.txt value>
rm -rf .next && tar xzf /root/backups/pre-<ts>/next-build.tar.gz   # restores the serving build
systemctl start majid-systems
curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/en    # expect 200
```

Because this release changes no dependency, no env var and no nginx config, R3 needs no
`npm ci` and no nginx reload. If a future redeploy of this branch does include dependency changes,
`npm ci` runs in the worktree during `--prepare` and the serving build is unaffected until the swap.

**Git-level restore** (only if the branch history itself must be undone): the live checkout stays at
the restored SHA; `origin/main` is moved back with `git push --force-with-lease` and the tag
`release/2026-12-16` is deleted. This is a history rewrite and needs the owner's explicit word —
the fast paths above do not rewrite anything.

## Rollback triggers (any one of these)

* the activate health check fails (R1 fires automatically) or `/en` / `/fa` do not return 200;
* the marker is missing, the build serves a stale SHA, or the service crash-loops;
* `/api/lead/health` reports storage not writable, or a real contact submission does not register;
* a layout or content regression the owner judges unacceptable on a live page;
* server 5xx rate rises above its pre-deploy baseline in the first 24 h.

## Post-release watch (24–72 h)

Umami: contact submissions, pageviews per route, 404s. Server: `journalctl -u majid-systems` 5xx
lines. Search Console: recrawl of the rewritten titles/descriptions (owner access only). Fixes found
in this window are branch edits → normal gate → redeploy with the same script.

Not known: how fast search engines recrawl the changed metadata, and real-device CLS. Both are
outside this session's reach and belong to the post-release watch.
