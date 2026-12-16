# Production release report — quantiviq.xyz repositioning

**STATUS: DONE** — the repositioned site is live on **https://quantiviq.xyz**.

| Item | Value |
|---|---|
| Live commit | `0813d44` (`origin/main`) |
| Live build id | `MPyh3i61T4CoGV5l4AOzR` |
| Release tag | `release/2026-12-16` → `0813d44` (moved to the final verified build) |
| Previous live build | `63112b2` / build `c7cWPsnnfuaz-3YFhFW2N1` |
| Branch | `repositioning/master-brief-20261216` (merged into `main` by fast-forward) |
| `origin/main` tip | `8023b0b` — documentation only, one commit ahead of the deployed code (`0813d44`) |
| Pre-release backup | `/root/backups/pre-20261216-140349` (219 MB) |
| Rollback snapshots kept by the deploy script | `.next.prev-20261216-173741` (`63112b2`), `.next.prev-20261216-174947` (`7dfb65b`), one more from the third activation |

## Headlines

1. **Live verification caught two production-only defects the local QA could not see, and both are
   fixed and redeployed.** Unknown *bare* paths answered **500** because the new branded-404
   middleware cloned `req.nextUrl` — behind nginx that absolutizes to `https://localhost:3000`, so
   Next proxied the rewrite over TLS to an HTTP server (EPROTO). And `/journey` had 3
   `nested-interactive` axe nodes (`<svg role="img">` wrapping `role="button"` nodes) — a route the
   local axe matrix never included. Final state: live crawl **169 pages, every check 0**; live axe
   **52 views, 0 critical+serious**.
2. **⚠️ Contact notifications are in the durable outbox, not email.** Production `.env.production`
   has `LEAD_NOTIFY_EMAIL` but no `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_FROM`, so
   `GET /api/lead` reports `notify: "outbox"` with **`outboxPending: 2`** — both entries dated
   **2026-11-02**, i.e. they predate this release. Leads are stored (`storage: "writable"`,
   `/opt/majid-systems/.data/leads.jsonl`), nothing is lost, but **the owner is not being emailed**
   until the SMTP keys are added and the service restarted.
3. **⚠️ One brief requirement is not satisfied by this session: the image-capable visual review of
   the screenshots.** The active model route declares no image input (`read_image` unavailable) and
   subagents / `web_search` fail with the provider's "Insufficient Balance". 16 PNGs are captured in
   `captures-ia/shots/stage8/` (gitignored) for the owner to inspect; automated checks do not judge
   whether a page looks right.

## Deploy timeline (all times UTC, 2026-12-16)

| Time | Action | Result |
|---|---|---|
| 14:03 | `release_backup.py` → `/root/backups/pre-20261216-140349` | `HEAD-SHA` `63112b2`, `BUILD_ID` `c7cWPsnnfuaz-3YFhFW2N1`, `next-build.tar.gz` 30.8 MB, `source.tar.gz` 197.9 MB, nginx configs, service unit, env **names** |
| 14:07 | `deploy_release.py --sha 7dfb65b --activate` (deploy #1) | HTTP 200, marker 1, build `ucV7JM50R5ryaQBupv-DB`; previous build kept at `.next.prev-20261216-173741` |
| 14:08–14:14 | live crawl `crawl-live.json` | all 11 content checks **0**, but `/no-such-page` → **500** (console error + tracker missing) |
| 14:08 | server log after the probe | `Failed to proxy https://localhost:3000/en/no-such-page … ssl3_get_record:wrong version number` — the diagnosis in one line |
| — | fix in `src/middleware.ts` + guard in `test/middleware.test.ts`, commit `f545642` | `npm test` **218/218** |
| 17:49 | deploy #2 `--sha f545642 --activate` | build `Mm75kVth-B4VCZLiVhtIw`; previous kept at `.next.prev-20261216-174947` |
| — | live check | `/no-such-page` → **404** (21 134 B branded page), `/fabrikadabra` → 404, locale 404s unchanged |
| — | live crawl `crawl-live2.json` | **all 11 checks 0**, tracker missing **0** |
| — | live axe `axe-live2.json`, 18 routes × 2 = 36 views | **3 critical+serious** on `/journey`: `nested-interactive` ×2 (1440) + ×1 (390) |
| — | fix in `JourneyExperience.tsx` + `journey/widgets.tsx` (`role="group"`), commit `0813d44` | local axe on 11 root routes / 22 views: **0** |
| — | deploy #3 `--sha 0813d44 --activate` | build `MPyh3i61T4CoGV5l4AOzR` — the live build |
| — | live crawl `crawl-live3.json` | **all checks 0**, 169 pages |
| — | live axe `axe-live3.json`, 26 routes × 2 = 52 views | **0 critical+serious** |

Every activation used the repository's existing `scripts/ia/deploy_release.py`
(`--inspect` → `--prepare` → `--activate`), which refuses to activate unless `origin/main` equals
the requested SHA, swaps `.next` to `.next.prev-<ts>`, restarts `majid-systems`, and self-reverts if
the health check (HTTP 200 + marker + `HEAD == SHA`) fails. No permission system was bypassed and no
other server or service was touched.

## Final live verification (production, after deploy #3)

| Check | Method | Result | Evidence |
|---|---|---|---|
| HTTP status | crawler over the sitemap | 169 pages, **non-200 = 0** (155 sitemap URLs) | `raw/crawl-live3.json` |
| Titles ≤ 65 chars | crawler | **0** over | `raw/crawl-live3.json` |
| Descriptions 70–160 | crawler | **0** out of range | `raw/crawl-live3.json` |
| x-default on every alternates set | crawler | **0** missing | `raw/crawl-live3.json` |
| hreflang reciprocity | crawler | **0** violations | `raw/crawl-live3.json` |
| canonical / OG image / single H1 / JSON-LD | crawler | **0 / 0 / 0 / 0** | `raw/crawl-live3.json` |
| Internal links | crawler | 417 checked, **0 broken** | `raw/crawl-live3.json` |
| Browser overflow | 390 px pass | **0** pages | `raw/crawl-live3.json` |
| Analytics tracker | browser pass | present on **all 169**, `/_q/script.js` → **200** (4 773 B JS) | `raw/crawl-live3.json` |
| Page errors | browser pass | **0** | `raw/crawl-live3.json` |
| Console errors | browser pass | 3 — the three deliberate 404 probes | `raw/crawl-live3.json` |
| CLS (interactive routes) | browser pass | /en/contact **0.018**, /fa/contact 0, /en/mind 0, /fa/mind 0 | `raw/crawl-live3.json` |
| Accessibility | axe-core, 26 routes × 2 viewports | **0 critical+serious** in 52 views | `raw/axe-live3.json` |
| Positioning marker | `curl https://quantiviq.xyz/en` | `data-group="what-we-do"` ×1 | this report |
| Unknown bare path | `curl /no-such-page` | **404** branded page | this report |
| Legacy root redirect | `curl /services` | **308** → `/en/services` | this report |
| Lead API | `GET /api/lead` | `{"ok":true,"storage":"writable","notify":"outbox","outboxPending":2}` | this report |
| Tracker path behind nginx | `curl /_q/script.js` | **200**, `application/javascript`, 4 773 B | this report |
| Service | `systemctl is-active majid-systems` | `active`, enabled | deploy output |

```
live crawl, 2026-12-16 after deploy #3
non200/titles/descriptions/x-default/hreflang/canonical/og/h1/jsonld/links/overflow   0 0 0 0 0 0 0 0 0 0 0
tracker missing 0 · page errors 0 · CLS 0.018 max · axe 52 views 0 critical+serious
before -> after, the two live defects
/no-such-page (bare)   500 -> 404     nested-interactive on /journey   3 -> 0
```

## What is live, in one paragraph

The **AI Product & Decision Systems Studio** positioning with the tagline "Build better decisions
into your business.", three pillars, the four-item navigation, the new home/services/work/insights/
lab/contact pages in English and Persian, 21 + 21 articles with validated sources, the three
founder-verified claims only, the Phoenix count relabelled as owner-attested, the Free Best Router
as the third work card, and the hiring intent kept in the API but out of the company flow (owner
decision D2). Every URL that existed still resolves, `/en/solutions/<slug>/request` still `noindex`,
and no client, logo, testimonial or metric was invented — the claims register
(`docs/claims-register.md`) is the publication record.

## Open items and owner actions

| # | Item | Owner action | Blocking? |
|---|---|---|---|
| 1 | **Visual review of the screenshots** (brief requirement, not satisfied here) | open `captures-ia/shots/stage8/` (16 PNGs: 1440/390/320, EN + FA) or the live pages and confirm composition, spacing, typography | QA completeness only; site is live |
| 2 | **Lead email notifications** — `notify: "outbox"`, 2 pending from 2026-11-02 | add `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` to `/opt/majid-systems/.env.production` and restart `majid-systems`; the notifier activates when `SMTP_HOST` + `LEAD_NOTIFY_EMAIL` are both set, and leads are already stored in `.data/leads.jsonl` | no — leads are captured, email is not sent |
| 3 | Persian copy still needs a native review (item A9) | read the FA pages | no |
| 4 | WCAG 2.2 SC 2.5.8 target size: breadcrumb / inline links 16–19 px at 390 px | decide whether to change the global link rhythm | no |
| 5 | Search Console recrawl of the rewritten titles/descriptions | owner access only | no |

**Not known:** real-device behaviour (iOS Safari / Android Chrome), cold-cache Core Web Vitals,
field CLS, and how fast search engines recrawl the new metadata — none of these can be measured
from this session; they belong to the post-release watch in `RELEASE_AND_ROLLBACK_PLAN.md`.
No test lead was submitted to production (deliberately): the endpoint is verified by
`GET /api/lead` reporting writable storage plus the local end-to-end journey (9/9).

## Rollback, if needed

Previous builds are still on the server (`.next.prev-20261216-173741` = the pre-release `63112b2`
build, `.next.prev-20261216-174947` = the first repositioning build) and the pre-release snapshot is
in `/root/backups/pre-20261216-140349`. The three-level procedure, its commands and its triggers are
in `docs/repositioning/RELEASE_AND_ROLLBACK_PLAN.md`. Because this release changes no dependency, no
environment variable and no nginx config, restoring the previous `.next` and the previous checkout
SHA is the whole rollback.

## Evidence artifacts

`docs/repositioning/raw/`: `crawl-live.json` (deploy #1, shows the 500), `crawl-live2.json`
(deploy #2), `crawl-live3.json` (final), `axe-live2.json` (3 nodes on /journey), `axe-live3.json`
(final, 52 views 0), `crawl-stage8f.json` and `axe-stage8e.json` (local runs after the two fixes),
plus the Stage 8 local matrix (`crawl-stage8d/e.json`, `axe-stage8b/c/d.json`,
`qa-sweep-stage8.json`). Records: `STAGE_2_RECORD.md` … `STAGE_8_RECORD.md`,
`RELEASE_AND_ROLLBACK_PLAN.md`. Screenshots: `captures-ia/shots/stage8/` (gitignored).
