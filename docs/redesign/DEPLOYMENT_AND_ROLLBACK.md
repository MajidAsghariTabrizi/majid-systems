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
