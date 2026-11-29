# Deployment and rollback

**Nothing in this document has been executed.** The redesign lives on branch `redesign/quantiviq-living-system-20261129` (local, not pushed). Production (quantiviq.xyz @ 171.22.24.45) still runs `af1eefe` (verified by `git log`: `af1eefe Unify bilingual tree UI…`; the production release recorded at `e2eb66e`/`c796768`).

## Gates before any production deploy (owner approval required)

| Gate | Evidence required | Status |
| --- | --- | --- |
| Owner visual acceptance on the isolated preview | explicit approval message | pending |
| Content integrity: 213/213 routes identical to `CONTENT_BASELINE.json` | `CONTENT_INTEGRITY_REPORT.md` (check exits 0) | run at end of QA |
| Functional regression: 35 templates × 2 locales, no console errors / 4xx / overflow at 6 viewports | `FUNCTIONAL_REGRESSION_REPORT.md` | run at end of QA |
| Accessibility WCAG 2.2 AA: 0 contrast failures, keyboard paths, reduced motion | `ACCESSIBILITY_REPORT.md` | run at end of QA |
| Performance gates on a production build: LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms (clean protocol) | `PERFORMANCE_COMPARISON.md` | run at end of QA |
| `next build` + `node --import tsx --test test/*.test.ts` green | build log | run at end of QA |

Passing tests is never sufficient for a deploy; the owner's approval is.

## Deployment procedure (when approved)

Target: `root@171.22.24.45`, `/opt/majid-systems`, `majid-systems.service` (next start on 127.0.0.1:3000), nginx `/etc/nginx/sites-available/quantiviq`. Infrastructure is SHA-pinned and unchanged by this work.

```powershell
# 1. merge locally on the main branch (no force-push, no rewrite)
git checkout main; git merge --no-ff redesign/quantiviq-living-system-20261129
# 2. tag the release with its SHA
git tag release/living-system-<sha>
# 3. pre-deploy backup on the VPS (git HEAD, build identity, nginx, systemd, public-mind)
python scripts\release-backup.py
# 4. deploy (interactive password prompt; never commit the password)
python scripts\public_deploy.py
# 5. verify live
curl -sI https://quantiviq.xyz/en | Select-String "HTTP|content-type"
```

Expected after step 5: `HTTP/2 200`, `content-type: text/html`, and the page's `<meta name="theme-color" content="#0c0b0d">`.

## Rollback

Rollback point: `checkpoint/pre-redesign-20261129` = `af1eefe`.

```powershell
# on the VPS
cd /opt/majid-systems && git checkout af1eefe && npm ci && npm run build && systemctl restart majid-systems
curl -sI https://quantiviq.xyz/en | Select-String "HTTP"
```

If the restart fails: `systemctl status majid-systems` and `journalctl -u majid-systems -n 80`; restore files from the `release-backup.py` manifest under `/root/backups/pre-*/`. The redesign adds no environment variable, no migration and no schema change, so a code checkout is a complete rollback. Analytics (Umami) and the mind-deploy service are not touched by this release.

## What the release changes on disk

- 5 new CSS files under `src/app/design-system/`, 3 layouts re-wired (import order), theme-color `#0c0b0d` / `color-scheme: dark`.
- 11 legacy CSS files: colour literals migrated in place (192 replacements); `living-organization.css` deleted (replaced by `home.css`).
- New components: `components/living/LivingScene.tsx`, `components/living/scene/{geometry,renderer}.ts`; `LivingAnatomy.tsx` rewired to generated anchors; `LivingAtmosphere.tsx` uses the poster.
- New assets: `public/scene/*-poster-{1200,600}.webp` (6 files, 284 KB total).
- 40 insight hero SVGs re-paletted; `Header.tsx` brand mark inlined; `page.tsx` preload switched to the poster.
- Scripts and documents under `scripts/redesign/` and `docs/redesign/` (not shipped to the client).

## Preview isolation

The preview runs from the branch on `127.0.0.1:4310` (dev) and a production-build preview on a separate local port, with `NEXT_PUBLIC_UMAMI_WEBSITE_ID` unset (no analytics) and `X-Robots-Tag: noindex`. `/` redirects `307 → /en` with a **relative** Location, so the preview stays on its own origin (verified: `status 307 location=/en`).

## Release record — 2026-11-29 (owner-approved)

| Step | Result |
| --- | --- |
| Pre-release backup (VPS) | `/root/backups/pre-silver-bullet-20261129-111536` (git SHA, .next build, source, nginx, systemd units, public-mind) |
| Push | `main` af1eefe → e03f500, tag `release/living-system-20261129`; lock fix 5f73bec afterwards |
| Deploy | `scripts/public_deploy.py` — **failed mid-way**, see incident below; completed manually |
| Live build | `BUILD_ID bphgP7Kwuk4GKLII6y_2a` from e03f500, built on the VPS with 2 GB swap, `NODE_OPTIONS=--max-old-space-size=700` |
| Live verification (from outside) | 7 routes × 2 viewports: all 200, 0 overflow, 0 console errors, 0 failed requests; `theme-color` #060507 (home) / #0c0b0d; `X-Robots-Tag: noindex` on `/meet-majid`; Umami script 200; `/` → 307 `https://quantiviq.xyz/en` |

### Incident: ~15 min outage during the deploy (11:18–11:34 UTC)

1. 🔴 `npm ci --omit=dev` on the VPS (npm 10.8.2) refused: lock out of sync — `Missing @emnapi/core@1.11.3` (optional peer of `@napi-rs/wasm-runtime`). Local npm 11.6.2 does not flag it. The fallback `npm install` was OOM-killed (961 MB RAM, no swap, 1 vCPU) → the script still restarted the service → `next start` exit 1 → **502 on every portfolio route** (SmartTrader unaffected).
2. 🟢 Mitigation: 2 GB swapfile `/qv-build-swap` (now in `/etc/fstab`) → `npm install --omit=dev` → `npm run build` with `--max-old-space-size=700` (223/223 pages, ~6 min) → service restarted, verified locally and from outside.
3. 🟢 Prevention: lock synced in `5f73bec` (`npm ci --dry-run` passes on the VPS); the deploy script should abort **before** restarting the service when the install/build fails, and should create swap if missing — both are follow-ups to `scripts/public_deploy.py` (not changed in this release).

Rollback (if ever needed): `cd /opt/majid-systems && git checkout af1eefe && rm -rf .next && tar -xzf /root/backups/pre-silver-bullet-20261129-111536/site-next-build.tar.gz && systemctl restart majid-systems` — ~1 min, no rebuild.
