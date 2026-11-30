# RELEASE_RECORD_20261130.md — IA / content system / user journeys

Owner instruction: "do you publish to the productions? if not publish" (2026-11-30, after merge + push). Profile was generic/local_only; the explicit chat instruction is the owner approval for this deploy.

| Step | Result (Observed) |
| --- | --- |
| Pre-release backup (VPS) | `/root/backups/pre-silver-bullet-20261130-101031` (git SHA 5f73bec, .next build tar 28 MB, source tar, nginx, systemd, public-mind) |
| Push | `main` 690478f → 2e61cc8 (tag `release/ia-content-system-20261130`), later b7c7d31, 2f3bf6f |
| Deploy 1 — 2e61cc8 | `scripts/ia/deploy_release.py`: built in a git worktree while the old build kept serving (BUILD_ID `Kh36U-LPWCsrAXb-QqW6_`), swapped `.next`, restarted — **~6 s restart, no outage window**; health 200; previous build kept at `/opt/majid-systems/.next.prev-20261130-134425` |
| Live verification 1 | headers: /en /fa/solutions /sitemap.xml /admin/requests 200 · /insights → 308 /en/insights · /meet-majid noindex header · 48 absolute /en/ hrefs, 0 relative · sitemap 135 urls · Umami tag + `GET /_q/script.js` + `POST /_q/api/send` observed in a real browser (also on the shared tree /work, previously untracked) · E2E 45/47, link audit 213 routes / 615 hrefs / 0 broken / 0 redirected |
| Defect found by the live E2E | 🐛 **Locale cookie flipped by a prefetch.** On `/en/mind` the client prefetches the FA alternate (`GET /fa/mind?_rsc=…`); the middleware's "remember explicit locale" rule set `qv_locale=fa` on that prefetch, so the next bare hub (`/leadership`, `/explore`) opened in Persian for an EN visitor. Pre-existing rule (previous release), surfaced by the new hub redirects + the E2E. |
| Deploy 2 — b7c7d31 (guard 1) | Skipped the cookie when `Next-Router-Prefetch: 1` was present — **did not work**: Next strips that header before middleware (verified by curl straight to :3000). Rolled forward, not back (the defect was not a regression of the deploy). |
| Deploy 3 — 2f3bf6f (guard 2) | Cookie written only for document navigations (`Sec-Fetch-Dest: document` or absent); RSC/fetch requests never write it. The two cross-locale methodology links on `/insights/author` became plain anchors so the explicit navigation is still remembered. Build `fluv7J00fKlr-yV3u_4ah`, restart ~6 s, health 200; previous build at `.next.prev-20261130-142340` |
| Live verification 3 (final) | E2E **47/47** on https://quantiviq.xyz · prefetch probe: cookie stays `en` after `/en/mind`, `/leadership` → `/en/leadership`, `/explore` → `/en/explore`; explicit `/fa/` visit → `/fa/leadership` · link audit: see E2E_VERIFICATION_REPORT.md `Production |

## Why not `public_deploy.py`

It deletes `.next` while the old server is running, rewrites the systemd unit (which would drop the live unit's extra `Environment` lines), and restarts the service even when install/build failed — the exact chain of the 2026-11-29 outage. `scripts/ia/deploy_release.py` is the fail-before-restart replacement: SHA-pinned, builds in a worktree, swaps only after a successful build, health-checks the new build (marker + BUILD_ID + SHA) and restores the previous `.next` + source automatically if the check fails. It never touches nginx, systemd or certificates.

## Rollback (any time, ~1 min, no rebuild)

```bash
# on the VPS — previous release build is kept next to the live one
cd /opt/majid-systems && rm -rf .next && mv .next.prev-20261130-142340 .next && git reset -q --hard b7c7d31 && systemctl restart majid-systems
# or the full previous release (living-system redesign, 5f73bec):
cd /opt/majid-systems && git checkout 5f73bec && rm -rf .next && tar -xzf /root/backups/pre-silver-bullet-20261130-101031/site-next-build.tar.gz && systemctl restart majid-systems
```

## Open items after this release
- Umami dashboards: new `nav_group_open` keys (`approach`, `knowledge`) and the 11 new journey events need widgets.
- `.next.prev-*` directories on the VPS (two, ~30 MB each) — delete after a few days.
- Deferred list in IMPLEMENTATION_CHANGELOG.md (dead code, Mind-gateway hardening, tracked scratch scripts) — separate missions.
