# Stage 8 — QA, accessibility, performance and evidence

Date: 2026-12-16 · Branch: `repositioning/master-brief-20261216` · Target under test: the **local
production build** (`npm run build` + `npm run start -- -p 4400`), never production traffic.
Every number below is measured on that build; raw artifacts are in `docs/repositioning/raw/`.

Environment note: the Umami tracker path `/_q/script.js` exists only behind the production nginx.
QA runs therefore set `NEXT_PUBLIC_UMAMI_WEBSITE_ID=qa-verify` and the crawler fulfils `**/_q/**`
with an empty script. Without that stub the run produces 169 console `ERR_FAILED` lines that
describe the test rig, not the site. The `qa_sweep` tool cannot stub it and reports one
`404 /_q/script.js` per page — expected, not a defect.

## Evidence

| Check | Tool | Scope | Result | Artifact |
|---|---|---|---|---|
| Content, metadata, links | `scripts/audit/crawl_verify.py` | 169 pages, 424 internal links | all 11 content checks **0** | `raw/crawl-stage8d.json` |
| Browser pass (overflow, console, tracker, errors) | same | 169 pages | overflow **0**, console errors **3** (the three deliberate 404 probes), tracker missing **0**, page errors **0** | `raw/crawl-stage8d.json` |
| Layout shift (CLS) | same, interactive routes only | /en/contact, /fa/contact, /en/mind, /fa/mind | **0.018 / 0 / 0 / 0** (was 0.56 on /en/contact at 390 px) | `raw/crawl-stage8d.json` |
| Accessibility | `scripts/audit/stage8_axe.mjs` (axe-core, wcag2a/2aa/221a/221aa/22aa/best-practice) | 18 routes × 2 viewports = 40 views, critical+serious only | **0** | `raw/axe-stage8b.json` |
| Accessibility recheck after code edits | same | /en, /en/contact, /fa/contact, /en/mind, /fa/mind, /en/lab × 2 = 12 views | **0** | `raw/axe-stage8c.json` |
| Accessibility on shared work routes | same | 8 routes × 2 = 16 views | **0** after the `.diagram` fix (was 6 `scrollable-region-focusable` nodes at 390 px) | `raw/axe-stage8d.json` |
| Layout/overflow sweep | `scripts/redesign/qa_sweep.py` | 18 routes × 3 viewports (1440×900, 390×844, 320×568) = 54 rows | overflow **0**; every row HTTP 200; failures only `/_q/script.js` 404 (rig) | `raw/qa-sweep-stage8.json` |
| Contact journey | Playwright end-to-end (local) | `/api/lead` health → `?intent=` preselect → fill → POST → success panel → health | **9/9 PASS** | this record, "Contact journey" below |
| Keyboard & focus | Playwright | skip link, dropdowns, mobile sheet, focus rings | PASS after the skip-link fix | this record, "Keyboard" below |
| Screenshots | `scripts/audit/stage8_shots.py` | 16 PNGs, 1440/390/320 | captured | `captures-ia/shots/stage8/` (gitignored) |

## What QA actually changed

| Finding | Cause | Fix | After |
|---|---|---|---|
| CLS **0.56** on /en/contact at 390 (0.21 at 1440) | `LeadForm` called `useSearchParams`, so the page wrapped it in `<Suspense fallback={null}>`: the server HTML contained an 87 px container that grew to 475 px on hydration | `?intent=`/`?src=` preselection moved into a mount effect; the Suspense boundary is gone and the form is server-rendered | CLS **0.018**; the form is in the initial HTML |
| CLS **0.27** on /en/mind at 1440 | the `MindFullPage` Suspense fallback is an empty div; the chat area grows to 591/578/712 px when JS arrives, shoving the SEO section down | `.mind-workspace:empty` reserves the measured height per breakpoint | CLS **0** (crawler) |
| CLS reported as **14.4** by the crawler | `add_init_script` was called once per route on one page object, so N layout-shift observers accumulated and added the same shift N times | registered once per page | numbers now agree with `qa_sweep` |
| 169 console `ERR_FAILED` | the crawler aborted its own `/_q/**` requests | fulfils them with an empty 200 | 3 (the 404 probes) |
| axe `nested-interactive` ×2 on /en/lab | `<g role="button" tabIndex={0}>` inside an `<svg role="img">` | svg is `role="group"` | 0 |
| 32 px horizontal overflow on /work at 390 | `.btn` is `white-space: nowrap` in `design-system/base.css`, which loads after `site-polish.css` and won the cascade; the longest CTA was 405 px wide | `white-space: normal` at the winning source | overflow **0** |
| axe `scrollable-region-focusable` ×6 on shared work routes at 390 | ASCII architecture diagrams are scrollable `<pre>` blocks with no keyboard reach | `tabIndex={0}` on each `.diagram` + a `:focus-visible` ring | 0 |
| Skip link activated but focus stayed on the link | `<main id="main">` was not focusable, so fragment navigation only set the hash | `tabIndex={-1}` on `<main>` (both layouts) + no ring on the page target | focus lands on `main` |
| **Production only**: axe `nested-interactive` ×3 on `/journey` (both viewports) | two `<svg role="img">` diagrams contain focusable `role="button"` nodes (career map, marketplace network). The local axe matrix never included `/journey`, so the rule had not been exercised there — the lab topology was fixed the same way earlier | `role="group"` on both SVGs (labels kept); local axe on 11 root routes / 22 views → 0 | live axe 52 views, 26 routes → **0 critical+serious** |
| **Production only**: unknown *bare* paths answered **500** ("Internal Server Error", 21 bytes) while `/en/unknown` returned the branded 404 | the stage-3 branded-404 block cloned `req.nextUrl`; behind nginx `next start -H 127.0.0.1` absolutizes that to `https://localhost:3000`, so Next proxied the rewrite over TLS to an HTTP server, hit EPROTO and returned 500. Locally the clone stays on the request origin, which is why the local Stage 8 runs could not see it | the rewrite target is built on `base` (canonical public origin in production, request origin in dev/`QV_PREVIEW_ORIGIN`) and carries the query; source guard added in `test/middleware.test.ts` | live `/no-such-page` → **404** branded page (verified after the redeploy) |
| `/en/work/phoenix` 404 in my own QA list | the work pages are locale-agnostic (`/work/<slug>`) — the locale-prefixed URL is genuinely not a route | route list corrected to `/work/phoenix` (no site change; no page links to `/en/work/*`, crawl reports 0 broken links) | sweep rows all 200 |

## Contact journey (Playwright, local production build)

```
PASS /api/lead health 200 + ok -- {'ok': True, 'storage': 'writable', 'notify': 'outbox', 'outboxPending': 0}
PASS ?intent=infrastructure preselects after mount -- infrastructure
PASS retired ?intent=hiring is ignored (owner decision D2) -- diagnostic
PASS form SSR before hydration
PASS POST /api/lead -> 200 -- 200
PASS API returns ok + a reference id (payload key is 'id') -- {"ok": true, "id": "QV-mxq4zlgy-51fa"}
PASS success panel rendered -- "Your request is registered as QV-mxq4zlgy-51fa..."
PASS health after submit readable -- storage writable, outboxPending 1
PASS empty required field blocks submit (native validation), no success panel -- aria-invalid=true
SUMMARY pass=9 fail=0
```

The submission wrote one local test lead (`.data-local-test/`, gitignored). SMTP is not configured
locally so the notification went to the durable outbox — that is the designed fallback, not a failure.
Local test leads were **not** sent to production and no production lead was created.

## Keyboard (Playwright, 1366×900 and 390×844)

```
tab order /en: skip link "Skip to content" (#main) -> brand -> What We Do -> Work -> Insights -> About
focus ring on focused nav control: 2px solid rgb(224, 131, 163)
after Enter on skip link: activeElement = main, :focus-visible = true, outline 3px none
dropdown: Enter opens (aria-expanded=true), focus enters the menu, Escape closes and returns focus to the button
mobile sheet: .nv-burger Enter opens (aria-expanded=true), Escape closes, focus returns to the burger
```

## Screenshots — captured, but NOT visually reviewed

16 PNGs in `captures-ia/shots/stage8/` (gitignored): `en-1440x900.png`, `en-390x844-full.png`,
`en-320x568.png`, `en_services-1440x900.png`, `en_services-390x844.png`,
`work_phoenix-1440x900.png`, `work_phoenix-390x844.png`, `en_lab-1440x900.png`,
`en_lab-390x844.png`, `en_contact-1440x900.png`, `en_contact-390x844-full.png`,
`en_contact-320x568.png`, `en_mind-1440x900.png`, `fa-1440x900-full.png`, `fa-390x844.png`,
`fa_services-390x844.png`.

**⚠️ The brief's requirement "use an image-capable visual reviewer to inspect actual screenshots"
is NOT satisfied by this session.** The active model route declares no image input, so the
`read_image` tool is unavailable, and every subagent / `web_search` call fails with the provider's
"Insufficient Balance" — there is no image-capable reviewer to delegate to. The screenshots exist
and are one command away from review (`python scripts/audit/stage8_shots.py` on the live site with
`--base https://quantiviq.xyz`). **Owner action:** open `captures-ia/shots/stage8/` (or the deployed
pages) and confirm composition, spacing and typography; automated checks do not judge whether the
page looks right.

## Known and deliberately not fixed

* **WCAG 2.2 SC 2.5.8 target size**: breadcrumb and inline links measure 16–19 px tall at 390 px
  (`Home` 37×16, `Work` 32×16, `Built systems` 82×16, footer brand 98×17). The inline-text
  exception covers links inside prose; breadcrumbs are below the 24 px minimum. axe's `target-size`
  rule is not part of the default tag set, so it is not in the axe numbers above. Fixing it means
  changing the global link/typography rhythm — an owner decision, not a QA edit.
* `/en/solutions/<slug>/request` is `noindex` by design (18 pages): not crawled as indexable, not a defect.
* Persian copy is machine-authored and still needs a native review (booked as item A9 in the owner
  verification list). QA checked it renders and reads structurally, not that a native speaker approves it.

Not known: real-device behaviour (iOS Safari, Android Chrome) and true field CLS from analytics —
both need post-deploy traffic this session cannot produce.
