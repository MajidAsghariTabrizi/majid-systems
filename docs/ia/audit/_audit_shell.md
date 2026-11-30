# IA Audit — TASK A: Website Shell, Routes & Navigation

| Field | Value |
|---|---|
| Repository | `D:\PycharmProjects\github-work\majid-systems` |
| Branch | `refactor/ia-content-system-20261129` (clean tree per delegating brief; not re-verified here) |
| Stack | Next.js `14.2.18` (App Router), React 18.3.1, TypeScript 5.5.3 — `package.json:19-22,33` |
| Production origin | `https://quantiviq.xyz` (`src/content/shared.ts:13`) |
| Method | Read-only: glob/grep/read over `src/app`, `src/components`, `src/content`, `src/middleware.ts`, `next.config.mjs`, `nginx/quantiviq.conf`, `content/`. No build, no server, no git mutation, no network. |
| Badges | `Observed` = read in source · `Inferred` = consequence of framework behaviour, not executed · `Unknown` = not verifiable from source |

## 0. Headline counts

| Metric | Value | Source |
|---|---|---|
| `page.tsx` files | **36** | enumeration of `src/app` |
| `layout.tsx` files (root layouts) | **3** — `(exec)`, `(shared)`, `[locale]`; **no `app/layout.tsx`** | enumeration |
| `route.ts` handlers | **8** (+3 generated: `sitemap.xml`, `robots.txt`, `manifest.webmanifest`) | enumeration |
| Localized static URL patterns | 20 patterns × 2 locales = **40 URLs** | `src/app/[locale]/**/page.tsx` |
| Localized dynamic URLs | **170** = articles 40 (20 EN + 20 FA) + books 20 + topics 10 + solutions 80 + solution-request 80 | content counts below |
| Shared unlocalized HTML pages | **21** = 7 static + 4 `/work/[slug]` + 10 `/notes/[slug]` | `src/app/(shared)` |
| Exec + admin pages | 2 (`/meet-majid`, `/admin/requests`) | enumeration |
| **Public HTML routes excl. `/request` pages** | **213** (incl. `/admin/requests`) / **212** excluding it | this audit — matches existing `docs/ia/routes.json` (213 entries) and the "~213" brief |
| HTML routes incl. `/solutions/[slug]/request` | **293** | this audit |
| Solutions | **40** in **6** categories (8 `flagship`, 32 `scoping`) | `src/content/solutions/index.ts:11-18,30-37`; status grep over `entries-a..d.ts` |
| Insight articles | 20 EN + 20 FA, 0 drafts (21st EN file `TEMPLATE.md` has no frontmatter → skipped by loader) | `content/insights/*.md`, `src/content/insights/index.ts:298-326` |
| Pillars / Books / Notes / Flagship projects | 5 / 10 / 10 / 4 | `insights/index.ts:55-61`, `content/knowledge/books.json`, `notes.ts`, `projects.ts:44,128,196,284` |
| Sitemap `<url>` entries | 14 core (EN only) + 20 books + 6 insights static + 10 topics + 40 articles + 7 shared + 4 work + 10 notes + 2 solutions index + 16 solution detail = **129** | `src/app/sitemap.ts` |
| Hard-coded (non-dictionary) nav/footer strings | 40+ (see `3) | `Header.tsx`, `Footer.tsx`, `LocaleSwitcher.tsx` |

## 1. Route inventory

### 1.1 Routing topology `Observed`

- **Three root layouts, no root `layout.tsx`** (Next "multiple root layouts" pattern). Each renders its own `<html>`. Consequence `Inferred`: any navigation between trees (`/[locale]/*` ↔ `/(shared)/*` ↔ `/(exec)/*`) triggers a full document load instead of client-side routing.
- **No rewrites and no redirects in `next.config.mjs`** (59 lines; only `headers()` at L29-56). All application redirects live in `src/middleware.ts`.
- **`/smart-trader/*` is NOT a Next.js route.** It is served by nginx from a separate static tree (`/root/smart-trader/static`) with `sub_filter` link rewriting (`nginx/quantiviq.conf:59-112`). It never enters the Next `(shared)` layout. The brief's classification of `/smart-trader/*` as a shared-layout route is therefore **not supported by source**.
- No `app/not-found.tsx` at the root; each public tree has its own (`[locale]/not-found.tsx`, `(shared)/not-found.tsx`). Paths matching no layout get Next's default 404 `Inferred`.

### 1.2 Redirects, rewrites and edge routing

| From | To | Status | Defined at | Note |
|---|---|---|---|---|
| `/{any}/` (trailing slash) | same path without slash | 308 | `src/middleware.ts:60-62` | preserves query string |
| `/` | `/en` or `/fa` (cookie `qv_locale=fa`) | 307 | `middleware.ts:78-84` | no Accept-Language detection (by design, L79-80) |
| `/about` | `/en/about` | 308 | `middleware.ts:19`, L86-90 | |
| `/contact` | `/en/contact` | 308 | `middleware.ts:20` | hit by `profile/page.tsx:246` |
| `/services` | `/en/services` | 308 | `middleware.ts:21` | |
| `/method` | `/en/method` | 308 | `middleware.ts:22` | |
| `/system` | `/en/system` | 308 | `middleware.ts:23` | |
| `/lab` | `/en/lab` | 308 | `middleware.ts:24` | |
| `/proof` | `/en/proof` | 308 | `middleware.ts:25` | |
| `/privacy` | `/en/privacy` | 308 | `middleware.ts:26` | |
| `/insights`, `/solutions`, `/mind`, `/leadership`, `/explore` (un-prefixed) | **no redirect → 404** | — | absent from `LEGACY` (L18-27) | inconsistent legacy coverage |
| `http://quantiviq.xyz`, `http://www.…` | `https://` same host | 301 | `nginx/quantiviq.conf:16` | |
| `https://www.quantiviq.xyz/*` | `https://quantiviq.xyz/*` | 301 | `nginx/quantiviq.conf:28` | |
| `/smart-trader/`, `/smart-trader` | static `/pages/dashboard.html` | rewrite | `nginx:88-89` | edge, outside Next |
| `/smart-trader/{name}` | static `/pages/{name}.html` | rewrite | `nginx:90-91` | e.g. landing, owner, login, register, pricing, app, insights, dashboard |
| `/smart-trader/static/*`, `/smart-trader/api/*` | alias / proxied API | rewrite | `nginx:62-79` | |
| `/_q/*` | Umami analytics proxy `127.0.0.1:3010` | proxy | `nginx:132-148` | |
| Middleware matcher | excludes `_next/static`, `_next/image`, any path containing a dot | — | `middleware.ts:95-98` | |

### 1.3 Route table

Page types: **hub** (index), **detail**, **tool** (interactive), **evidence** (proof/method), **conversion** (contact/request), **legacy** (shared builder tree), plus `legal` / `admin` where the given vocabulary has no fit. "Sitemap" = has its own `<url>` entry in `src/app/sitemap.ts`.

#### Localized static pages — layout `[locale]`, locale `en` + `fa` (40 URLs)

| Route pattern | Layout | Type | Source file | Sitemap | Redirect into it / notes |
|---|---|---|---|---|---|
| `/{locale}` | [locale] | hub (home) | `src/app/[locale]/page.tsx` | EN `<url>` only; FA missing | `/` → 307. Home-only desktop nav variant (Header.tsx:153-159). |
| `/{locale}/about` | [locale] | conversion | `[locale]/about/page.tsx` | EN only | `/about` → 308. Links to `/profile` (L75). |
| `/{locale}/contact` | [locale] | conversion | `[locale]/contact/page.tsx` | EN only | `/contact` → 308. Header/footer CTA target. |
| `/{locale}/explore` | [locale] | tool | `[locale]/explore/page.tsx` | EN only | `dynamicParams=false` (L10); hreflang without x-default (L27). |
| `/{locale}/insights` | [locale] | hub | `[locale]/insights/page.tsx` | **both** ✓ | `InsightsIndexJsonLd` (L77). Un-prefixed `/insights` → 404. |
| `/{locale}/insights/author` | [locale] | evidence | `insights/author/page.tsx` | **both** ✓ | breadcrumb (L55). Not in nav. |
| `/{locale}/insights/books` | [locale] | hub | `insights/books/page.tsx` | EN only | breadcrumb (L52); `dynamicParams=false` (L14). |
| `/{locale}/insights/enterprise-ai-stack` | [locale] | evidence | `insights/enterprise-ai-stack/page.tsx` | EN only | breadcrumb (L49); `dynamicParams=false` (L11). |
| `/{locale}/insights/methodology` | [locale] | evidence | `insights/methodology/page.tsx` | **both** ✓ | breadcrumb (L51). Not in nav (linked from insights index). |
| `/{locale}/lab` | [locale] | tool | `[locale]/lab/page.tsx` | EN only | `/lab` → 308. robots index:true (L23). |
| `/{locale}/leadership` | [locale] | evidence | `[locale]/leadership/page.tsx` | **MISSING** ✗ | indexable, canonical + hreflang (L39-44). Links to `/resume` (L73, L158) and `/open-source` (`en.ts:270`). |
| `/{locale}/method` | [locale] | evidence | `[locale]/method/page.tsx` | EN only | `/method` → 308. |
| `/{locale}/mind` | [locale] | tool | `[locale]/mind/page.tsx` | EN only | robots index:true (L28). |
| `/{locale}/mind/flows` | [locale] | tool | `[locale]/mind/flows/page.tsx` | EN only | `dynamicParams=false` (L10). Not in nav. |
| `/{locale}/privacy` | [locale] | legal | `[locale]/privacy/page.tsx` | EN only | `/privacy` → 308. robots index:true (L20). |
| `/{locale}/proof` | [locale] | evidence | `[locale]/proof/page.tsx` | EN only | `/proof` → 308. Links to `/profile` (L98); `SHARED_EN` list (L37). |
| `/{locale}/services` | [locale] | conversion | `[locale]/services/page.tsx` | EN only | `/services` → 308. |
| `/{locale}/solutions` | [locale] | hub | `[locale]/solutions/page.tsx` | **both** ✓ | robots index:true (L36). Base URL from env `NEXT_PUBLIC_SITE_URL` (L23). |
| `/{locale}/solutions/find` | [locale] | tool | `[locale]/solutions/find/page.tsx` | ✗ (noindex, L32) | correct exclusion. Base from env (L15). |
| `/{locale}/system` | [locale] | evidence | `[locale]/system/page.tsx` | EN only | `/system` → 308. Uses `t.nav.cta` (L108). |

#### Localized dynamic pages — layout `[locale]` (170 URLs)

| Route pattern | URLs | Type | Source file | Sitemap | Notes |
|---|---|---|---|---|---|
| `/{locale}/insights/[slug]` | 20 EN + 20 FA = **40** | detail | `[locale]/insights/[slug]/page.tsx` | **both** ✓ (conditional FA alt, sitemap.ts:165-191) | `dynamicParams=false` (L36); `ArticleJsonLd` BlogPosting + BreadcrumbList (L95); breadcrumb (L100); RSS `alternates.types` (L53); per-locale OG image (L45). hreflang unconditional (L52) — safe today (20/20), fragile if an EN-only article is added. |
| `/{locale}/insights/books/[slug]` | 10 × 2 = **20** | detail | `insights/books/[slug]/page.tsx` | **both** ✓ | `dynamicParams=false` (L26); breadcrumb (L69). |
| `/{locale}/insights/topics/[topic]` | 5 × 2 = **10** | hub | `insights/topics/[topic]/page.tsx` | **both** ✓ (no x-default) | `dynamicParams=false` (L14); breadcrumb (L62). |
| `/{locale}/solutions/[slug]` | 40 × 2 = **80** | detail | `[locale]/solutions/[slug]/page.tsx` | flagship only: 8 × 2 = **16** ✓ | robots by status (L25: scoping = noindex,follow); `Service` JSON-LD inline (L102-115) always uses `.en` text; breadcrumb (L117). |
| `/{locale}/solutions/[slug]/request` | 40 × 2 = **80** | conversion | `[locale]/solutions/[slug]/request/page.tsx` | ✗ (noindex,nofollow L25) | correct exclusion; no `generateStaticParams` (rendered on demand). |

#### Shared unlocalized pages — layout `(shared)`, `<html lang="en">` (21 URLs)

| Route pattern | URLs | Type | Source file | Sitemap | Notes |
|---|---|---|---|---|---|
| `/journey` | 1 | legacy · experience | `(shared)/journey/page.tsx` | ✓ | renders `JourneyExperience` (L18); its content links to `/profile`, `/resume` (`src/content/journey.ts:147-148`). |
| `/profile` | 1 | legacy · detail | `(shared)/profile/page.tsx` | ✓ | `HomeJsonLd` (L33); title = personal `SITE.name — tagline` (L14); banner link `/` → 307 (L36); CTA `/contact` → 308 (L246). |
| `/work` | 1 | legacy · hub | `(shared)/work/page.tsx` | ✓ | lists flagship → `/work/[slug]` (L46). |
| `/work/[slug]` | 4 (phoenix, smart-trader, free-best-router, universal-engineering-agent) | legacy · detail | `(shared)/work/[slug]/page.tsx` | ✓ (flagship) | `notFound()` unless flagship (L44); `SoftwareSourceCode` JSON-LD (L72); og:type article (L33); back link to `/work` (L94). |
| `/notes` | 1 | legacy · hub | `(shared)/notes/page.tsx` | ✓ | |
| `/notes/[slug]` | 10 | legacy · detail | `(shared)/notes/[slug]/page.tsx` | ✓ | metadata hand-rolled (L16-35): absolute canonical, **no `og:image`, no `twitter`**; `Article` JSON-LD (L52); links to related `/work/[slug]` (L79) and "← All notes" (L89). |
| `/engineering` | 1 | legacy · evidence | `(shared)/engineering/page.tsx` | ✓ | static content, no outbound links. |
| `/open-source` | 1 | legacy · hub | `(shared)/open-source/page.tsx` | ✓ | |
| `/resume` | 1 | legacy · detail | `(shared)/resume/page.tsx` | ✓ | `robots: { index: true }` (L18); link to `/journey` (L32). |
| `/admin/requests` | 1 | admin | `(shared)/admin/requests/page.tsx` | ✗ (correct) | **`'use client'`, zero `metadata`/robots definitions** → inherits shared layout: canonical = `https://quantiviq.xyz` (home), default indexable. Rendered inside the public Header/Footer. |
| `(shared)/not-found.tsx` | — | 404 | `(shared)/not-found.tsx` | — | EN only; links `/` (307) and `/work` (L30-33). |

#### Executive tree — layout `(exec)` (1 URL)

| Route | Layout | Type | Source file | Sitemap | Notes |
|---|---|---|---|---|---|
| `/meet-majid` | (exec) — no Header/Footer | tool | `(exec)/meet-majid/page.tsx` | ✗ (correct) | meta robots noindex,nofollow,nocache (L7); `<meta robots>` in layout head (`(exec)/layout.tsx:19`); `X-Robots-Tag` + `Cache-Control: no-store` (`next.config.mjs:49-53`); string `meet-majid` appears in no nav/footer/link (only its own component and `api/public-mind/chat/route.ts:52`) — unlisted ✓. |

#### Route handlers and generated metadata routes

| Route | Methods | Mode | Source | Purpose |
|---|---|---|---|---|
| `/insights.json` | GET | `force-static` | `src/app/insights.json/route.ts:4,8` | EN machine-readable article index |
| `/insights.xml` | GET | `force-static` | `src/app/insights.xml/route.ts:4,7` | EN RSS (`application/rss+xml`, L37) |
| `/fa/insights.json`, `/fa/insights.xml` | GET | `force-static` | `src/app/fa/insights.{json,xml}/route.ts` | FA counterparts |
| `/api/lead` | GET (health probe, L19), POST (L66) | `force-dynamic`, nodejs | `src/app/api/lead/route.ts:10-11` | lead intake |
| `/api/admin/requests` | GET (L27), PATCH (L62) | `force-dynamic`, nodejs | `src/app/api/admin/requests/route.ts:7-8` | admin console API; **not in robots disallow** |
| `/api/lab/status` | GET (L16) | `force-dynamic` | `src/app/api/lab/status/route.ts:14` | lab status |
| `/api/public-mind/chat` | POST (L13) | `force-dynamic`, nodejs | `src/app/api/public-mind/chat/route.ts:8-9` | Mind chat |
| `/sitemap.xml` | generated | — | `src/app/sitemap.ts` | see `5 |
| `/robots.txt` | generated | — | `src/app/robots.ts` | see `5; no `public/robots.txt` exists |
| `/manifest.webmanifest` | generated | — | `src/app/manifest.ts` | name "Quantiviq — Better Decisions, Connected Work" (L7) ≠ `BRAND.title`; `start_url: '/'` (307) |

#### Edge-only and static public files (not App Router)

| Path | Served by | Evidence |
|---|---|---|
| `/smart-trader/*` | nginx static + proxy | `nginx/quantiviq.conf:59-112` |
| `/_q/*` | nginx proxy (analytics) | `nginx/quantiviq.conf:132-148` |
| `/llms.txt`, `/og-image.svg`, `/og-quantiviq.svg`, `/favicon.svg`, `/fonts/*`, `/og/*`, `/scene/*`, `/images/*`, `/insights/*`, `/lab/*` | `public/` | directory listing |
| `/a7f3c9e21b84d5f6092c7e1a4b8d36f5.txt` | `public/` (32 bytes) | purpose `Unknown` |

### 1.4 Count reconciliation

| Scope | Count |
|---|---|
| Localized static (20 patterns × 2) | 40 |
| Localized dynamic, indexable-pattern (40 + 20 + 10 + 80) | 150 |
| Shared tree | 21 |
| Exec | 1 |
| **Subtotal "public routes" (excl. `/request`)** | **212** |
| `/admin/requests` | +1 → **213** (= `docs/ia/routes.json` entries) |
| `/solutions/[slug]/request` (noindex) | +80 → **293** |

### 1.5 Sitemap coverage gaps `Observed`

| Gap | Affected routes | Evidence |
|---|---|---|
| **FA `<url>` entries missing** — only EN listed with `xhtml:link` alternates | 14 core pages: `/fa`, `/fa/explore`, `/fa/services`, `/fa/system`, `/fa/lab`, `/fa/method`, `/fa/proof`, `/fa/about`, `/fa/contact`, `/fa/privacy`, `/fa/mind`, `/fa/mind/flows`, `/fa/insights/enterprise-ai-stack`, `/fa/insights/books` | `sitemap.ts:15-29` (`loc()` emits one URL), `:33` |
| **Indexable page absent from sitemap entirely** | `/en/leadership`, `/fa/leadership` | not in `sitemap.ts`; page is indexable with hreflang (`leadership/page.tsx:39-44`) |
| `lastModified` = build time (`new Date()`) | the 14 core + 7 shared entries | `sitemap.ts:18,32,204` |
| `x-default` absent | topics (`:145-148`), articles (`:174,185-188`), solutions (`:232-235`) | |
| Correctly excluded | `/solutions/find`, `/solutions/[slug]/request`, scoping solutions, `/meet-majid`, `/admin/requests`, feeds, API | |

## 2. Global shell per layout

### 2.1 Layout comparison `Observed`

| Aspect | `[locale]/layout.tsx` | `(shared)/layout.tsx` | `(exec)/layout.tsx` |
|---|---|---|---|
| Lines | 133 | 61 | 24 |
| `<html>` | `lang={locale}`, `dir=rtl` for fa (L103) | `lang="en" dir="ltr"` fixed (L46) | `lang="en" dir="ltr"` (L16) |
| Header | `<Header locale>` (L125) → **locale nav set** | `<Header />` (L54) → **builder nav set**, hard-coded EN labels | **none** (by design, L10-12) |
| Footer | `<Footer locale>` (L127) | `<Footer />` (L56) → builder footer | **none** |
| Language switcher | inside Header | inside Header; always links to `/en` or `/fa` **home** (`LocaleSwitcher.tsx:30-33`) | none |
| Header CTA | `t.nav2.start` → `/{locale}/contact` (Header:264) | `t.nav2.start` (EN) → `/en/contact` | none |
| Mobile menu | dialog sheet, full `groups` (Header:276-320), locale shortcuts only when `locale` (L283-290) | same sheet, builder groups, no shortcuts | none |
| Floating Mind panel | `<QuantiviqMind locale>` (L128) | `<QuantiviqMind locale="en">` (L57) | none |
| Analytics | `<AnalyticsScript page="site">` (L129) | **absent** | `page="exec"` (L21) |
| JSON-LD in shell | `<QuantiviqJsonLd>` in `<head>` (L121) | **absent** | none |
| Skip link | `dict(locale).skipToContent` (L124) | hard-coded "Skip to content" (L53) | none |
| Metadata | `generateMetadata` (L32-83): template `%s · Quantiviq`, canonical `/{l}`, hreflang en/fa/x-default, OG, twitter, robots index, `category: technology` | static (L24-34): same template, **canonical `SITE.canonicalUrl` (home) for every page that does not override**, no `languages`, no `robots` field | none (page sets noindex) |
| `viewport.themeColor` | `#0c0b0d` (L87) | `#0c0b0d` (L38) | none (home page overrides to `#060507`, `[locale]/page.tsx:15`) |
| FA font preload | Estedad (L109-120) | n/a | n/a |
| CSS imports | globals, silver-bullet, header-v2, home-v2, mind-evidence, solutions, site-polish, signature, tokens, base, components, migration (L13-24) | globals, header-v2, site-polish, signature, tokens, base, components, migration (L9-16) — **no silver-bullet / home-v2 / solutions / mind-evidence** | exec.css, tokens, base, components, migration (L2-6) |
| Header width | `--max-wide`; **1480px on home** (`living-organization.css:30`) | `--max-wide` | exec.css |
| Content width tokens | `--max` 1200 / `--max-wide` 1360 / `--max-narrow` 720 (`design-system/tokens.css:66-68`) — **conflicts with `globals.css:73-75` (1280px)**; tokens wins by import order | same tokens; pages use `.container` / `.container-wide` with inline `paddingTop: '4.5rem'` (`work/page.tsx:25`, `notes/page.tsx:22`, `engineering/page.tsx:22`, `open-source/page.tsx:22`) | own (`exec.css`) |
| Breadcrumbs | 7 detail pages only (see `2.6 #11) | none | n/a |
| 404 | `[locale]/not-found.tsx` (client; EN/FA by path, L7-16) | `(shared)/not-found.tsx` (EN) | none |

### 2.2 Primary navigation — locale mode `Observed` (`Header.tsx:42-90`)

| # | Group label EN / FA | Source | Item label EN / FA | Target | Notes |
|---|---|---|---|---|---|
| 1 | Solutions / راهکارها | **hard-coded** Header:46 | All solutions / همه راهکارها | `/{l}/solutions` | items hard-coded (L48) |
| | | | Find your solution / راهکار خود را پیدا کنید | `/{l}/solutions/find` | noindex page; hard-coded (L49) |
| 2 | Approach / رویکرد | `nav2.approach` en/fa:152 | System / سیستم | `/{l}/system` | `nav.system` :166 |
| | | | Method / روش | `/{l}/method` | `nav.method` :167 |
| | | | Explore / تجربه کنید | `/{l}/explore` | `nav.explore` :163 |
| 3 | Services / خدمات | `nav.services` :165 | (direct link) | `/{l}/services` | |
| 4 | Evidence / شواهد | `nav2.evidence` :153 | Proof / شواهد | `/{l}/proof` | `nav.proof` :168 — **FA label identical to its group** |
| | | | Lab / آزمایشگاه | `/{l}/lab` | `nav.lab` :170 |
| | | | Selected work / کارهای منتخب | `/work` (unlocalized) | `nav2.work` :154; `sharedEn` → "EN" badge (L248) |
| 5 | Insights / تحلیل‌ها | `nav.insights` :164 | Insights / تحلیل‌ها | `/{l}/insights` | **item label identical to group** |
| | | | Book Library / کتابخانه | `/{l}/insights/books` | `nav2.library` :155 |
| | | | Enterprise AI Stack / معماری هوش مصنوعی سازمانی | `/{l}/insights/enterprise-ai-stack` | `nav2.stack` :156 |
| 6 | About / درباره | `nav.about` :169 | About / درباره | `/{l}/about` | **item label identical to group** |
| | | | Leadership / رهبری | `/{l}/leadership` | `nav.leadership` :171 |
| | | | Mind / دستیار هوشمند | `/{l}/mind` | `nav.mind` :172 |
| | | | Journey / سفر | `/journey` (unlocalized) | `nav.journey` :176; "EN" badge |
| CTA | Start a conversation / شروع گفت‌وگو | `nav2.start` :157 | | `/{l}/contact` | header (L264) + sheet (L314) |
| Menu / Close | Menu / منو · Close / بستن | `nav2.menu` :158, `nav2.close` :159 | | | burger L267-270; sheet close L280 |

**Home-only desktop variant** (`pathname === '/{locale}'`, Header:153-159) — replaces all six groups:

| Label EN / FA | Source | Target |
|---|---|---|
| Architecture / معماری | hard-coded (L155) | `#anatomy` — anchor exists (`[locale]/page.tsx:67`) |
| Simulator / شبیه‌ساز | hard-coded (L156) | `#experience` — anchor exists (`[locale]/page.tsx:82`) |
| Insights / تحلیل‌ها | `nav.insights` | `/{l}/insights` |
| About / درباره | `nav.about` | `/{l}/about` |

The mobile sheet on home still renders the full six-group set (Header:292 uses `groups`, not `desktopGroups`).

**Mobile sheet extras (locale only)** — all hard-coded (Header:284-288, 317): "Start here / از اینجا شروع کنید", "What would you like to do? / دوست دارید چه کاری انجام دهید؟", shortcuts "Find the right solution" → `/{l}/solutions/find`, "Ask Quantiviq Mind" → `/{l}/mind`, note "Bring a workflow, a question or a bottleneck…".

Routes **not reachable from the locale nav or footer**: `/{l}/insights/author`, `/{l}/insights/methodology`, `/{l}/insights/topics/[topic]`, `/{l}/insights/[slug]`, `/{l}/solutions/[slug]` (via listings), `/{l}/mind/flows`, `/resume`, `/engineering`, `/open-source`.

### 2.3 Primary navigation — builder/shared mode `Observed` (`Header.tsx:91-102`)

| Group | Label | Source | Items | Target |
|---|---|---|---|---|
| work | Work | hard-coded (L92) | direct | `/work` |
| notes | Notes | hard-coded (L93) | direct | `/notes` |
| engineering | Engineering | hard-coded (L94) | direct | `/engineering` |
| builder | Profile | hard-coded (L97) | `NAV.filter(href ∈ {/profile, /journey, /resume, /open-source})` (L98-100) | **resolves to only "Open Source" and "Journey"** because `NAV` (`shared.ts:45-52`) contains neither `/profile` nor `/resume` |

### 2.4 Footer groups `Observed` (`Footer.tsx`)

**Locale mode** (L15-44):

| Group title EN / FA (source) | Links (label source) |
|---|---|
| For your team / برای تیم شما — **hard-coded** (L17) | Find your solution / راهکار مناسب را پیدا کنید (hard-coded L19) → `/{l}/solutions/find` · All solutions / همهٔ راهکارها (hard-coded L20) · Services (`nav.services`) · Method (`nav.method`) · Discuss your challenge / دربارهٔ مسئله‌تان صحبت کنیم (hard-coded L23) → `/{l}/contact` |
| Ideas & evidence / ایده‌ها و شواهد — **hard-coded** (L27) | Ask Quantiviq Mind / از دستیار هوشمند بپرسید (hard-coded L29) · Proof (`nav.proof`) · System (`nav.system`) · Insights (`nav.insights`) · Book Library (`nav2.library`) |
| Background & projects / مسیر و پروژه‌ها — **hard-coded** (L37) | Journey (`nav.journey`, EN badge) · Builder Profile / پروفایل سازنده (`nav.builder`, EN) · Work / پروژه‌ها (hard-coded L41, EN) · Notes / یادداشت‌ها (hard-coded L42, EN) — all unlocalized |

Identity block (L76-84): wordmark → `/{l}` (L77); tagline `footer.tagline` (en/fa:184); founder name/title; LinkedIn `rel="me noopener"`. Bottom (L107-110): © year · `SITE.domain`; Privacy → `/{l}/privacy`, label = `t.meta.privacy.title.split(' — ')[0]`. `aria-label` hard-coded: fa 'مسیرهای پیشنهادی و منابع سایت' else 'Next steps and site resources' (L85).

**Builder mode** (L45-71) — every string hard-coded:

| Group | Links |
|---|---|
| Explore Quantiviq | Quantiviq home → `/en` · Solutions for your team → `/en/solutions` · Ask Quantiviq Mind → `/en/mind` · Start a conversation → `/en/contact` |
| Work & writing | Builder profile → `/profile` · Work → `/work` · Notes → `/notes` · The journey → `/journey` |
| Elsewhere | GitHub, LinkedIn (external, `rel="me noopener"`) |

Tagline in builder mode = `SITE.tagline · SITE.location` (L78); wordmark → `/en`; privacy → `/en/privacy` (via `lp()`, L14). "Elsewhere" exists **only** in builder mode.

### 2.5 Language switcher & CTA `Observed` (`LocaleSwitcher.tsx`)

- Two-button segmented control `[English | فارسی]`, `role=group`, `aria-label = switcher.label` ('Language' / 'زبان', en/fa:181). Rendered in the header bar on desktop **and** mobile (never inside the sheet) — Header:263.
- Behaviour (L28-37): writes cookie `qv_locale` (1 year), replaces the `/en|fa` prefix preserving path/query/hash; **on shared pages (`current === null`) it navigates to `/{to}` home — the deep route is lost**. Uses `router.push` (no refresh).
- FA button `aria-label="فارسی"` hard-coded (L57); `compact` prop exists (L14) but is never passed by Header.
- CTA wording across the shell: header & sheet = `nav2.start` "Start a conversation"; footer locale = "Discuss your challenge" (L23) and "Start a conversation" only in builder footer (L52); `/profile` page CTA = "Get in touch" (`profile/page.tsx:247`); `nav.cta` 'Rebuild a Function' / 'بازسازی یک بخش' (en:174) used once on `/system` (`system/page.tsx:108`); `nav.contact` 'Contact' used once (`insights/[slug]/page.tsx:260`).

### 2.6 Shell inconsistencies `Observed` unless marked

| # | Inconsistency | Evidence |
|---|---|---|
| 1 | **Three navigation sets in one component**: locale (6 groups), home-only desktop (4 entries), builder (4 entries); home mobile sheet uses the locale set while home desktop uses the variant | Header:42-102, 153-159, 292 |
| 2 | **Builder "Profile" dropdown is broken**: filter expects `/profile` and `/resume` in `NAV`, which does not contain them → dropdown shows only "Open Source", "Journey"; `/profile` and `/resume` are **not linked from the shared header** | Header:98-100; `shared.ts:45-52` |
| 3 | **Hard-coded nav/footer strings bypass the dictionaries** (FA cannot be edited in one place): group 'Solutions'/'راهکارها' + 2 items (Header:46-49); builder 'Work/Notes/Engineering/Profile' (92-97); home 'Architecture/Simulator' (155-156); all 6 footer group titles (Footer:17,27,37,47,56,65); 6 footer link labels (19,20,23,29,41,42); the entire builder footer (47-70); sheet strings (Header:284-288, 317); `aria-label`s (Header:211,220,277,279,291; Footer:85); switcher 'فارسی' (LocaleSwitcher:57) | listed |
| 4 | **Duplicate group/item labels**: Insights ▸ Insights (Header:73/75), About ▸ About (82/84); FA "شواهد ▸ شواهد" (Evidence group :64 → Proof item :66; `fa.ts:153` vs `:168`) | listed |
| 5 | **Dead dictionary keys**: `footer.product`, `footer.company`, `footer.builder`, `footer.rights` (en/fa:186-189) — zero references in `src` | grep |
| 6 | **Dead navigation constants**: `ROOT_NAV`, `ROOT_NAV_CTA`, `BUILDER_LINK` exported, never imported; `ROOT_NAV` still points at un-prefixed `/about` (→ 308) | `shared.ts:34-42,54`; grep |
| 7 | **Shared layout is missing** analytics, `QuantiviqJsonLd`, localized skip link, hreflang, and any `robots` default; `lang` is fixed to `en` | `(shared)/layout.tsx:24-60` |
| 8 | **Default canonical of the shared tree is the home URL** — any page that forgets `socialMeta()` shares it; `/admin/requests` does exactly that and is indexable | `(shared)/layout.tsx:32`; `admin/requests/page.tsx` (no metadata) |
| 9 | **Widths**: home header/sections 1480px vs `--max-wide` elsewhere; `--max-wide` defined twice (1280 vs 1360), `--header-h` twice (72 vs 64); shared pages hard-code `4.5rem` top offset inline | `living-organization.css:30,49`; `globals.css:73-77` vs `tokens.css:66-70` |
| 10 | **Active state**: prefix match (`startsWith(href + '/')`) highlights "All solutions" and "Find your solution" simultaneously on `/{l}/solutions/find` and both `/solutions` items on any solution detail; brand never active on `/{l}` (`isActive('/')` compares to `'/'`); home anchor items get no active state; `aria-current` only on exact match | Header:39-40, 104-105, 243-244, 255 |
| 11 | **Breadcrumbs only on 8 pages**: `insights/[slug]` (:100), `insights/topics/[topic]` (:62), `insights/books/[slug]` (:69), `insights/methodology` (:51), `insights/books` (:52), `insights/author` (:55), `insights/enterprise-ai-stack` (:49), `solutions/[slug]` (:117). None on about/services/system/method/lab/proof/leadership/mind/mind/flows/explore/contact/privacy nor any shared page; shared details use a text back link instead | grep `breadcrumb` |
| 12 | **Dead CSS**: `site-header-locale` class has no rule anywhere (Header:209); `.site-header .nav` (`globals.css:5846`) targets a class the header no longer renders (it uses `.nv-bar`, Header:220); `.nav-builder` (`globals.css:2352`) unused | grep |
| 13 | **Locale footer omits** `/about`, `/leadership`, `/explore`, `/lab`, `/resume`, `/engineering`, `/open-source`; **builder footer omits** `/engineering`, `/open-source`, `/resume`; `/resume` is reachable only from `/{l}/leadership` and the journey content | Footer:15-71; `leadership/page.tsx:73,158`; `journey.ts:148` |
| 14 | **Brand link in builder mode** goes to `/` (307 hop) rather than `/en`; the builder footer wordmark goes to `/en` | Header:211; Footer:77 |
| 15 | **Comment drift**: Header doc-block says "five primary entries (Approach, Services, Evidence, Insights, About)" — the code renders six (Solutions was added) | Header:18-19 vs 42-90 |

## 3. Hard-coded internal link targets in nav / footer / CTA components

Canonical = matches a route in `1.3 without a redirect.

| Component | Line | Target | Canonical? | Remark |
|---|---|---|---|---|
| Header (locale) | 211 | `/{locale}` (brand) | ✓ | |
| Header (locale) | 48 | `/{l}/solutions` | ✓ | |
| Header (locale) | 49, 287 | `/{l}/solutions/find` | ✓ | noindex destination |
| Header (locale) | 56 | `/{l}/system` | ✓ | |
| Header (locale) | 57 | `/{l}/method` | ✓ | |
| Header (locale) | 58 | `/{l}/explore` | ✓ | |
| Header (locale) | 61 | `/{l}/services` | ✓ | |
| Header (locale) | 66 | `/{l}/proof` | ✓ | |
| Header (locale) | 67 | `/{l}/lab` | ✓ | |
| Header (locale) | 68 | `/work` | ✓ | unlocalized by design; root-layout crossing |
| Header (locale) | 75 | `/{l}/insights` | ✓ | |
| Header (locale) | 76 | `/{l}/insights/books` | ✓ | |
| Header (locale) | 77 | `/{l}/insights/enterprise-ai-stack` | ✓ | |
| Header (locale) | 84 | `/{l}/about` | ✓ | |
| Header (locale) | 85 | `/{l}/leadership` | ✓ | page missing from sitemap |
| Header (locale) | 86, 288 | `/{l}/mind` | ✓ | |
| Header (locale) | 87 | `/journey` | ✓ | unlocalized |
| Header (locale) | 155 | `#anatomy` | ✓ anchor | exists |
| Header (locale) | 156 | `#experience` | ✓ anchor | exists |
| Header (locale) | 264, 314 | `/{l}/contact` (CTA) | ✓ | |
| Header (builder) | 211 | `/` (brand) | ⚠ 307 gateway | not a canonical page |
| Header (builder) | 92 | `/work` | ✓ | |
| Header (builder) | 93 | `/notes` | ✓ | |
| Header (builder) | 94 | `/engineering` | ✓ | |
| Header (builder) | 98-100 | `/open-source`, `/journey` (via `NAV`) | ✓ | intended `/profile`, `/resume` never emitted |
| Header (builder) | 264, 314 | `/en/contact` (CTA) | ✓ | leaves the tree |
| Footer (locale) | 19 | `/{l}/solutions/find` | ✓ | |
| Footer (locale) | 20 | `/{l}/solutions` | ✓ | |
| Footer (locale) | 21 | `/{l}/services` | ✓ | |
| Footer (locale) | 22 | `/{l}/method` | ✓ | |
| Footer (locale) | 23 | `/{l}/contact` | ✓ | |
| Footer (locale) | 29 | `/{l}/mind` | ✓ | |
| Footer (locale) | 30 | `/{l}/proof` | ✓ | |
| Footer (locale) | 31 | `/{l}/system` | ✓ | |
| Footer (locale) | 32 | `/{l}/insights` | ✓ | |
| Footer (locale) | 33 | `/{l}/insights/books` | ✓ | |
| Footer (locale) | 39 | `/journey` | ✓ | |
| Footer (locale) | 40 | `/profile` | ✓ | |
| Footer (locale) | 41 | `/work` | ✓ | |
| Footer (locale) | 42 | `/notes` | ✓ | |
| Footer (both) | 77 | `/{l}` / `/en` | ✓ | |
| Footer (both) | 82, 67-68, 93 | LinkedIn / GitHub | external | `rel="me noopener"` |
| Footer (both) | 109 | `/{l}/privacy` / `/en/privacy` | ✓ | |
| Footer (builder) | 49-52 | `/en`, `/en/solutions`, `/en/mind`, `/en/contact` | ✓ | |
| Footer (builder) | 58-61 | `/profile`, `/work`, `/notes`, `/journey` | ✓ | |
| `shared.ts` (dead) | 34-40 | `#operating-model`, `#method`, `#proof`, `/journey`, **`/about`** | `/about` ✗ → 308 | never rendered |
| `shared.ts` (dead) | 42 | `#method` | anchor | never rendered |
| `shared.ts` (dead) | 54 | `/profile` | ✓ | never rendered |

Non-shell pages with **non-canonical** internal targets: `(shared)/profile/page.tsx:246` → `/contact` (308 → `/en/contact`); `profile/page.tsx:36` → `/` (307); `(shared)/not-found.tsx:30` → `/` (307).

## 4. Legacy routes: layout, entry and return paths

All six legacy roots use the **`(shared)` root layout**: same `Header`/`Footer` components as the localized site but in **builder mode** (no `locale` prop), `<html lang="en" dir="ltr">`, a reduced CSS set, no analytics, no JSON-LD, no breadcrumbs, `QuantiviqMind` pinned to `en`.

| Route | Layout | How a user gets there | How a user gets back | Own header/footer? |
|---|---|---|---|---|
| `/journey` | (shared) | locale Header About ▸ Journey (Header:87, EN badge); locale Footer "Journey" (Footer:39); builder Footer (61); `/resume` (resume:32) | builder Header (Work/Notes/Engineering/Profile), brand → `/` 307, switcher → `/en|fa` home, CTA → `/en/contact`; in-content links to `/profile`, `/resume` (`journey.ts:147-148`) | shared components, different nav set |
| `/profile` | (shared) | locale Footer "Builder Profile" (Footer:40); builder Footer (58); `/about` (about:75); `/proof` (proof:98); `src/content/quantiviq.ts:324` (rendering site not traced — `Unknown`); **not from the shared header** (`2.6 #2) | banner "← Quantiviq — AI-native organization transformation" → `/` (307, profile:36-38); CTA "Get in touch" → `/contact` (308 → `/en/contact`, :246); header brand/switcher/CTA; footer cross-links | shared components |
| `/work`, `/work/[slug]` | (shared) | locale Header Evidence ▸ "Selected work" (Header:68, EN badge); locale Footer (41); builder Header "Work"; `/profile` (58, 115); `/notes/[slug]` (79); shared not-found (33) | detail → `/work` button (work/[slug]:94); index → header/footer only | shared components |
| `/notes`, `/notes/[slug]` | (shared) | builder Header "Notes"; locale Footer (42); `/profile` (204, 210) | detail → "← All notes" (89) and related `/work/[slug]` (79); index → header/footer only | shared components |
| `/resume` | (shared) | **only** `/{l}/leadership` (73, 158) and journey content (`journey.ts:148`); in sitemap (priority 0.5) | link "THE CONVERGENCE →" → `/journey` (32); header/footer | shared components; print-optimised sheet |
| `/engineering` | (shared) | builder Header "Engineering"; `/profile` (173); `/proof` `SHARED_EN` (37); `quantiviq.ts:356` (`Unknown` rendering site) | header/footer only (page has no outbound links) | shared components |

**Does it feel like a separate site?** `Inferred` from source: it reads as a distinct English "builder portfolio" subsite wearing the brand chrome. Differences a visitor meets at the boundary: (a) the primary nav changes from six commercial groups to Work/Notes/Engineering/Profile; (b) the footer changes to Explore Quantiviq / Work & writing / Elsewhere; (c) the switcher stops being a same-page toggle and becomes a jump to the locale home; (d) the CTA leaves the tree for `/en/contact`; (e) no breadcrumbs and no "← back to Quantiviq" affordance except the `/profile` banner; (f) content uses a narrower design-system subset and inline spacing; (g) every entry from the locale tree is flagged "EN" (Header:248, Footer:97), every exit lands on a home or contact page rather than the originating page.

## 5. Metadata / SEO

| Concern | Mechanism | Source |
|---|---|---|
| Title | Layout template `%s · Quantiviq`, default `BRAND.title`; pages set `title` via `metadata` or `generateMetadata`; home uses `dict(l).meta.home` | `[locale]/layout.tsx:38`, `(shared)/layout.tsx:26`, `[locale]/page.tsx:22-25`, `shared.ts:27` |
| Canonical | `socialMeta()` returns `alternates.canonical = path` (relative, resolved against `metadataBase`). 34 of 36 pages call it; exceptions: `/meet-majid` (noindex, no canonical), `/admin/requests` (none → home canonical), `/notes/[slug]` (absolute canonical, no `socialMeta`) | `src/lib/social.ts:14-51`; layouts `:37` / `:25`; `notes/[slug]/page.tsx:27` |
| Base URL | `SITE.canonicalUrl` everywhere except the three solutions pages, which read `process.env.NEXT_PUBLIC_SITE_URL ?? 'https://quantiviq.xyz'` | `shared.ts:13`; `solutions/[slug]/page.tsx:21`, `solutions/page.tsx:23`, `solutions/find/page.tsx:15` |
| hreflang | Page-level `alternates.languages` via `socialMeta({ languages })` (23 pages) or inline; `x-default` present on 14, **absent** on `explore`, `mind/flows`, `insights/books`, `enterprise-ai-stack`, `topics/[topic]`, `insights/[slug]`, `solutions`, `solutions/find`, `solutions/[slug]`, `books/[slug]`. Layout fallback (`[locale]/layout.tsx:44-51`) only applies to pages that override nothing. Shared tree emits none (correct — unlocalized). | grep `languages:`; `social.ts:33` |
| Open Graph / Twitter | `socialMeta()`: `og:type` website or article, `og:locale` en_US/fa_IR, image `/og/quantiviq-og.png` 1200×630 default, per-article OG images; layout-level fallback card (`[locale]/layout.tsx:54-68`). `/notes/[slug]` has **no image and no twitter card** | `social.ts:35-49`; `insights/[slug]/page.tsx:45` |
| JSON-LD | `QuantiviqJsonLd` (`@graph` Person `/#founder` + `ProfessionalService` `/#organization`) on every `[locale]` page (layout:121; `JsonLd.tsx:82-133`). `HomeJsonLd` on `/profile` only (Person `url = home` + `WebSite` "Majid Asghari — Portfolio" with `SearchAction` → `/notes?q=`; `JsonLd.tsx:18-80`). `ArticleJsonLd` BlogPosting + BreadcrumbList and `InsightsIndexJsonLd` (`InsightsJsonLd.tsx`). `Service` inline on solution detail — name/description always `.en`, provider URL hard-coded (solutions/[slug]:102-111). `SoftwareSourceCode` on work detail; `Article` on note detail (publisher `@type` Person). **No JSON-LD** on the `(shared)` and `(exec)` shells or on about/services/system/method/proof/lab/leadership/mind/contact/privacy/explore/journey/work index/notes index/engineering/open-source/resume/books/topics/author/methodology/enterprise-ai-stack | listed |
| Sitemap | `src/app/sitemap.ts` → `/sitemap.xml`. Sources: hard-coded list of 14 core paths (:33), `BOOKS` (:39), insights static (:57-136), `PILLARS` (:137), `ARTICLES` EN/FA (:165-191), 7 shared paths (:194-207), `PROJECTS` flagship (:211), `NOTES` (:220), `SOLUTIONS` flagship (:237). Gaps in `1.5 | |
| robots.txt | `src/app/robots.ts`: allow `/`; **disallow `/.next/`, `/api/internal/` (no such route exists in `src/app` — stale entry), `/api/public-mind/`, `/smart-trader/`, `/api/lead`** (:13); `/api/admin/requests` **not** disallowed; AI agents OAI-SearchBot / ChatGPT-User / GPTBot / ClaudeBot allowed (:23-26); sitemap + host (:28-29). No `public/robots.txt` shadow (comment :5-6; directory listing) | |
| `/meet-majid` | Triple exclusion: meta robots `noindex, nofollow, noarchive` (exec layout:19 + page:7 incl. `googleBot.noarchive`), response header `X-Robots-Tag: noindex, nofollow, noarchive` + `Cache-Control: no-store` (`next.config.mjs:49-53`), not in sitemap; deliberately **not** in robots.txt so the noindex stays crawlable (robots.ts:14-17); no inbound links | |
| Security headers | `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy: interest-cohort=()` on `/(.*)`; immutable caching for `/_next/static` | `next.config.mjs:29-43` |
| Manifest | `manifest.ts`: name "Quantiviq — Better Decisions, Connected Work" ≠ `BRAND.title`; `start_url: '/'` (307) | `manifest.ts:7,11` |

## 6. Navigation-related files and i18n dictionaries

### Components / modules

| File | Role | Key lines |
|---|---|---|
| `src/components/Header.tsx` (323 lines, client) | Global header: nav groups, dropdowns, mobile sheet, CTA, switcher mount | groups 42-102; active logic 38-40, 104-105; home variant 153-159; brand 211; nav 220-260; actions 262-271; sheet 276-320 |
| `src/components/Footer.tsx` (114 lines) | Footer: identity, 3 link groups per mode, bottom bar | 10-14 props/helpers; 15-71 groups; 73-112 render |
| `src/components/Footer.module.css` | Footer styles (imported Footer:5) | — |
| `src/components/LocaleSwitcher.tsx` (65 lines, client) | EN/FA segmented switch, cookie `qv_locale` | 14; 18-26 detect; 28-37 navigate; 41-63 render |
| `src/components/mind/QuantiviqMind.tsx` | Floating Mind panel in both public layouts | — |
| `src/components/AnalyticsScript.tsx` | Analytics loader (`page="site"` or `"exec"`); absent in shared | — |
| `src/components/JsonLd.tsx`, `src/components/InsightsJsonLd.tsx` | Structured data emitters | 18-80, 82-133, 135-154, 156-175 |
| `src/lib/social.ts` (51 lines) | `socialMeta()` — canonical / hreflang / OG / Twitter | 14-51 |
| `src/content/shared.ts` (54 lines) | `SITE`, `BRAND`, `NAV` (used by Header only), `ROOT_NAV`/`ROOT_NAV_CTA`/`BUILDER_LINK` (dead) | 34-54 |
| `src/app/[locale]/layout.tsx`, `src/app/(shared)/layout.tsx`, `src/app/(exec)/layout.tsx` | Three root layouts | see `2.1 |
| `src/app/[locale]/not-found.tsx`, `src/app/(shared)/not-found.tsx` | 404 pages | |
| `src/middleware.ts` (98 lines) | Locale gateway, legacy 308s, trailing slash | 18-27; 60-62; 66-90; 95-98 |
| `next.config.mjs` (59 lines) | Headers only (incl. `/meet-majid` X-Robots-Tag) | 29-56 |
| `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/manifest.ts` | Generated metadata routes | |
| `nginx/quantiviq.conf` (159 lines) | Edge redirects, `/smart-trader`, `/_q`, proxy | 16, 28, 59-112, 132-158 |
| CSS: `src/app/globals.css` | `.site-header*`, `.container*`, `--max*`, stale `.site-header .nav` | 73-77; 226-240; 251-290; 2352-2370; 5836-5851 |
| CSS: `src/app/header-v2.css` | Header v2 / sheet | 40-50 |
| CSS: `src/app/design-system/tokens.css`, `components.css` | conflicting `--max-wide`/`--header-h`; CTA styles | tokens 66-70; components 49, 102-117 |
| CSS: `src/app/living-organization.css` | Home-only header/section width (1480px) | 29-30, 49 |

### i18n dictionaries `Observed` — identical line layout in both files

| File | Lines | Keys |
|---|---|---|
| `src/content/i18n/en.ts` (36,314 B) | 150 | `skipToContent` |
| | 151-160 | `nav2`: `approach`, `evidence`, `work`, `library`, `stack`, `start` (header CTA), `menu`, `close` |
| | 162-177 | `nav`: `explore`, `insights`, `services`, `system`, `method`, `proof`, `about`, `lab`, `leadership`, `mind`, `contact`, `cta`, `builder`, `journey` |
| | 178-182 | `switcher`: `en`, `fa`, `label` |
| | 183-191 | `footer`: `tagline`, `founderTitle`, `product`†, `company`†, `builder`†, `rights`†, `englishNote` |
| | 98-149 | `meta` (incl. `meta.home`, `meta.privacy.title` used for the footer privacy label) |
| `src/content/i18n/fa.ts` (53,200 B) | same | same keys |
| `src/content/i18n/index.ts` (22 lines) | 4-20 | `LOCALES`, `Locale`, `isLocale`, `localePath()`, `dict()`, `DEFAULT_LOCALE` |

† unused anywhere in `src`.

## 7. Findings register (prioritised)

| P | Finding | Impact | Evidence |
|---|---|---|---|
| P1 | `/admin/requests` is an indexable, client-rendered operator console inside the public shell, with the home URL as canonical | SEO duplicate + exposes an auth-gated admin surface to crawlers | `admin/requests/page.tsx` (no metadata); `(shared)/layout.tsx:32`; `robots.ts:13` |
| P1 | Builder "Profile" dropdown silently drops `/profile` and `/resume` (filter vs `NAV` mismatch) | Legacy pages unreachable from the shared header | Header:98-100; shared.ts:45-52 |
| P1 | Sitemap: no FA `<url>` for 14 core pages; `/leadership` missing in both locales | FA discovery depends on alternates; leadership page unlisted | sitemap.ts:15-33; leadership/page.tsx:39-44 |
| P2 | Three nav sets + ~40 hard-coded strings outside the dictionaries; FA "شواهد ▸ شواهد" and EN "Insights ▸ Insights" / "About ▸ About" duplicates | Maintenance drift, ambiguous labels, a11y confusion | Header:42-102, 153-159; Footer:15-71 |
| P2 | Shared tree: no analytics, no JSON-LD, home-canonical default, fixed `lang="en"`, switcher loses deep route | Inconsistent measurement/SEO; jarring locale boundary | `(shared)/layout.tsx`; LocaleSwitcher:30-33 |
| P2 | Un-prefixed `/insights`, `/solutions`, `/mind`, `/leadership`, `/explore` 404 while eight sibling legacy roots 308 | Inconsistent legacy handling / lost equity | middleware.ts:18-27 |
| P2 | `/notes/[slug]` has no OG image / Twitter card; solution `Service` JSON-LD is always English; `/profile` emits a competing "Majid Asghari — Portfolio" WebSite entity | Weak social shares on notes; inconsistent entity model | notes/[slug]:28-33; solutions/[slug]:102-111; JsonLd.tsx:59-72 |
| P3 | Width tokens conflict (`--max-wide` 1280 vs 1360, `--header-h` 72 vs 64); home 1480px; inline `4.5rem` offsets | Subtle layout drift between trees | globals.css:73-77; tokens.css:66-70; living-organization.css:30 |
| P3 | Dead code: `ROOT_NAV`/`ROOT_NAV_CTA`/`BUILDER_LINK`, 4 footer dict keys, `site-header-locale` class, `.site-header .nav`, `.nav-builder`, robots entry `/api/internal/`, `LocaleSwitcher compact` | Misleading maintenance surface | grep |
| P3 | `/smart-trader/*` is nginx-served, outside the Next shell and the sitemap; its only trace in the app is a robots disallow | Not part of the IA refactor's reachable surface; IA docs must treat it as edge | nginx:59-112; robots.ts:13 |

## Not known

- Exact rendering of unmatched un-prefixed paths (e.g. `/insights`): `Inferred` to be Next's default 404 without any site shell because no root `not-found.tsx` exists; not executed.
- Which page renders `src/content/quantiviq.ts` links (`:324` → `/profile`, `:356` → `/engineering`) — not traced.
- Purpose of `public/a7f3c9e21b84d5f6092c7e1a4b8d36f5.txt`.
- Whether `QV_PREVIEW_ORIGIN` or `NEXT_PUBLIC_SITE_URL` are set in production (affects redirect origins and the three solutions pages' canonical base).
- Git tree cleanliness and current commit hash (git not invoked).
