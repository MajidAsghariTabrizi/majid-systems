# Content entity and duplication audit (TASK B)

- Repo: `D:\PycharmProjects\github-work\majid-systems` · branch `refactor/ia-content-system-20261129` · read-only audit
- Scope: `src/content/**`, solution finder (`src/components/solutions/**`, `src/app/[locale]/solutions/**`), proof/work/profile pages that consume the same entities
- Method: grep/glob/read only; no builds, servers, git or network. Every fact below cites `file:line` under `src/` unless a path starts with `content/` or `public/`. Anything not verifiable from source is marked **UNKNOWN**.
- Path legend: `C/` = `src/content/`, `APP/` = `src/app/`, `CMP/` = `src/components/`.
- Badges: `Observed` = read directly in source · `Inferred` = derived from read source · `Unknown` = not in source.

---

## 0. Headline findings

| # | Finding | Evidence |
|---|---|---|
| 1 | **Finder shows raw internal ids as "why this matches" for 33 of 41 bottlenecks.** `finderMatch` looks the label up in `bottleneckOptions()` *without* an outcome, which returns only the 8 default keys; every other key falls back to `{en: key, fa: key}`. The comment at `C/solutions/index.ts:119-122` promises the opposite. | `C/solutions/index.ts:184-193, 201` `Observed` |
| 2 | **Commerce Intelligence is not a finder dimension.** Outcomes are sales/cash/operations/cx/knowledge; category is never scored. The three commerce-only bottlenecks (`market-blindness`, `slow-onboarding`, `channel-copies`) have labels but are in no `BOTTLENECK_GROUPS` list, so they can never be picked. | `C/solutions/index.ts:104-110, 168-174`; tags in `C/solutions/entries-d.ts` `Observed` |
| 3 | **Phoenix status is consistent in registries but stale/contradictory in descriptive copy.** Canonical: `retired` (`C/projects.ts:47`), `RETIRED 2026-09-17` (`C/quantiviq.ts:375`, `i18n/en.ts:471`). Contradictions: open-source description still says "Production-grade" with no retirement (`C/openSource.ts:41`); GitHub fallback description says "Production-grade" (`C/github.ts:60`); project `topics` still carry `production-ready` (`C/projects.ts:122`); all five Phoenix notes use present tense with no retirement note (`C/notes.ts:19,22,37,51`); journey classifies Phoenix as `kind: 'PRODUCTION'` (`C/journey.ts:426`). | see §4 `Observed` |
| 4 | **Agent Runtime has two evidence classifications.** `/proof` says `PRODUCTION` · `OWNER-ATTESTED` (`C/quantiviq.ts:354`, `i18n/en.ts:469`); the Living Organization says "Builder-attested runtime … documented through its builder's operational account" (`C/living-organization.ts:17-18`); the proof meta description calls it a "production agent runtime" (`i18n/en.ts:120`). Same underlying claim, three framings. | §4 `Observed` |
| 5 | **`src/content/quantiviq.ts` is mostly a shadow copy.** Only 4 files import it (`APP/[locale]/proof/page.tsx:7`, `CMP/OrgNervousSystem.tsx:13`, `CMP/OrgTransform.tsx:24`, `CMP/LearningLoop.tsx:12`). `BRAND`, `HERO`, `LATENCY_FORMS`, `OS_INTRO`, `LOOP_*`, `ENGAGEMENT`, `FINAL_CTA`, `PROOF_BRIDGE` are never imported; the live EN strings are byte-identical copies in `i18n/en.ts` (OS layers 8/8, flow 7/7, method 7/7 — diffed). `CMP/solutions/FeaturedSolutions.tsx` and `CMP/HomeStartGuide.tsx` (and therefore `C/home-guide.ts`) are rendered by no page. | grep of imports `Observed` |

---

## 1. Entity table

### 1.1 Overview

| Entity | Source file | Count EN / FA | id field | Fields | Canonical route |
|---|---|---|---|---|---|
| Solutions | `C/solutions/entries-a.ts` (types + 8 sales), `entries-b.ts` (7 finance), `entries-c.ts` (8 operations), `entries-d.ts` (5 cx + 5 enterprise + 7 commerce); aggregated `C/solutions/index.ts:11-18`; editorial detail `C/solutions/detail-content.ts` | 40 / 40 (every string is `L<T>`, `entries-a.ts:9`) | `id` (= slug = URL segment, `index.ts:26-28`) | `category`, `status: 'flagship'\|'scoping'`, `title`, `oneLiner`, `problem`, `buyer`, `capabilities[]`, `outcome`, `tags{outcomes,bottlenecks,types}`, `articles[]`, `related[]`, `flagship?{before[],after[],inputs,deliverables,faq[]}` (`entries-a.ts:11-31`). Detail layer per id: `inputs[]`, `deliverables[]`, `measures[]`, `scenario{context,workflow,result}` (`detail-content.ts:9-17, 33-274`), `boundary` by category (`:276-283`), generated `stages[3]` + `faq[3]` (`:294-317`). No dates, no evidence-classification field. | `/{locale}/solutions/{id}`, `/{locale}/solutions/{id}/request`; catalog `/{locale}/solutions`; finder `/{locale}/solutions/find` (`APP/[locale]/solutions/[slug]/page.tsx:13,52`) |
| Business domains (solution categories) | `C/solutions/index.ts:30-37` | 6 / 6 | `key` | `label` only | Used as catalog chips (`CMP/solutions/SolutionsBrowser.tsx:56-60`) |
| Services (engagement paths) | `C/i18n/en.ts:373-418` (`fa.ts` mirror, keys at `fa.ts:383-416`) | 4 / 4 | `key` (diagnostic, rebuild, infrastructure, partnership) | `name`, `oneLiner`, `whoFor`, `symptoms`, `deliverables` (one string), `notPromised`, `process`, `intent` | `/{locale}/services` → CTA `/{locale}/contact?intent={intent}` (`APP/[locale]/services/page.tsx:74`) |
| Method steps | `C/i18n/en.ts:447-455`; duplicate `C/quantiviq.ts:401-409` (`ENGAGEMENT.steps`, unimported) | 7 / 7 | `title` (MAP…EXPAND) | `title`, `note` | `/{locale}/method` |
| System layers (Organization OS) | `C/i18n/en.ts:432-441` (`system.osLayers`); duplicate `C/quantiviq.ts:136-201` (`OS_LAYERS`) | 8 / 8 | `num` + positional `key` (`APP/[locale]/system/page.tsx:12`) | `num`, `name`, `role`, `detail` | `/{locale}/system` |
| Scenarios — organization simulator | `C/simulator.ts:11-16` (`SIM_SIGNALS`); gate outcomes `CMP/explore/ExploreExperience.tsx:24-96`; roles `C/i18n/en.ts:21-26` | 4 signals × 3 gate choices; 4 roles / FA via `C/i18n/sim.ts` | `key` (SignalKey) | `label`, `note`; `GATE_OUTCOMES[signal][approve\|reject\|evidence]{en,fa,log}` | `/{locale}/explore#simulator` (`C/home-guide.ts:28` — file itself unused), homepage `#experience` |
| Scenarios — Decision Intelligence Laboratory | types `C/lab/types.ts`; dictionaries `C/lab/en.ts`, `C/lab/fa.ts`; snapshot `public/lab/snapshot.labpack` (gzip, not decoded) + `public/lab/manifest.json` | 9 experts (`types.ts:226-236`), 5 gates (`:221`), 6 states (`:222`), 4 actions (`:223`), 5 experiments, 18,600 decisions / 18,479 outcomes (`manifest.json:16-20`) | `decision_id` (`types.ts:39`), experiment key | `RichDecision` (`types.ts:36-75`), `BrainSnapshot`, `ExperimentInfo`, `AuditReports`; `meta.safety{live_execution,live_capital,mode}` (`:11`) | `/{locale}/lab` |
| Projects / work / proof records | `C/projects.ts:42-367` (`PROJECTS`), `C/quantiviq.ts:339-388` (`PRIMITIVES`), `C/i18n/en.ts:467-473` (`proof.items`), `C/github.ts:54-170, 316-325` | 4 projects (phoenix, smart-trader, free-best-router, universal-engineering-agent); 5 primitives (+ company-brain); 4 GitHub fallback repos / EN only | `slug` (projects), `key` (primitives) | Project: `category`, `status` (8-value union, only 4 used), `statusLabel`, `oneLiner`, `thesis`, `problem`, `whatIBuilt[]`, `whyItMatters`, `hasArchitecture/Pipeline/Safety`, `decisions[]`, `whatFailed[]`, `technicalImplementation[]`, `productImplications[]`, `lessons[]`, `currentState`, `githubUrl`, `languages[]`, `metrics?`, `topics?`, `dates{started,latest}` (`projects.ts:14-40`). Primitive: `name`, `oneLiner`, `proof`, `status`, `statusKind`, `href` + `level` in en.ts. | `/work/{slug}` (shared EN tree, flagship only — `APP/(shared)/work/[slug]/page.tsx:15`), `/proof` (locale) |
| Insights / articles (+ topics) | markdown `content/insights/{id}-{slug}.md`, `content/insights/fa/*.md`; loader `C/insights/index.ts`; ledger `content/insights/sources.json` (23 sources), `authors.json` | 20 / 20 (`status: published`; `TEMPLATE.md` is a contract, not an article) | `id` ("01"–"20") + `slug` | `ArticleFrontmatter` (`insights/index.ts:22-45`): `title`, `subtitle`, `excerpt`, `pillar`, `tags[]`, `author_id`, `published_at`, `updated_at`, `status`, hero/SEO fields, `source_ids[]`, `featured` (only 20), `discussion_questions[]`, `related_article_ids[]`. Evidence classification: via `sources.json` (`methodology_notes`, `limitations`, `supported_claims`) | `/{locale}/insights/{slug}`, `/{locale}/insights/topics/{pillar}`, `/{locale}/insights/author`, `/{locale}/insights/methodology` (`insights/index.ts:361-367`) |
| Pillars (article topics) | `C/insights/index.ts:62-103` (`PILLARS`), FA `:108-139` | 5 / 5 | `id` | `name`, `tagline`, `description`, `order` | `/{locale}/insights/topics/{id}` |
| Books | `content/knowledge/books.json` → `C/knowledge/index.ts:22-53` | 10 / 10 (`Bi` fields) | `id`, `slug`, `num`, `isbn13` | `edition`, `year`, `publisher`, `authors[]`, `officialSourceUrl`, `title`, `brief`, `takeaway`, `domains[]` (6), `sourceStatus: catalog-only\|owner-synthesis\|full-text-authorized`, `skillStatus{state,note}`, `mindConcepts[]`, `relatedFlow`, `relatedRepos[]`, `questions`. Observed: all 10 are `catalog-only` + `not-generated`. | `/{locale}/insights/books/{slug}` (`knowledge/index.ts:114-116`) |
| OSS stack layers | `content/knowledge/oss.json` → `C/knowledge/index.ts:120-145` | 5 / 5 | `id` | `order`, `name`, `githubUrl`, `license{label,note,boundaryUrl,cncfUrl}`, `brief`, `inputs`, `outputs`, `guard`, `whenNot`, `mindConcepts[]`, `relatedBooks[]`; file-level `verifiedAt`, `status` | `/{locale}/insights/enterprise-ai-stack` |
| Workflow atlas (flows) + mindsets | `content/knowledge/flows.json` → `C/knowledge/index.ts:151-181`; concepts `content/knowledge/concepts.json` → `:215-224` | 12 flows / 12; 11 concepts ("mindsets") / 11 | `id` | Flow: `domain` (6), `order`, `version`, `approvedStatus`, `publicSafe`, 17 contract fields (`:193-211`), `relatedBooks[]`, `relatedRepos[]` | `/{locale}/mind/flows` (`C/living-organization.ts:15`) |
| Knowledge sources | `content/knowledge/sources.json` → `C/knowledge/index.ts:228-237` | 19 / shared | `source_id` | `kind`, `title`, `url`, `supports[]`, `note` | cited by books/stack/flows pages |
| Field notes | `C/notes.ts:12-160` | 10 / EN only | `slug` | `number`, `title`, `category` (5 values), `lede`, `body[]`, `relatedProjects[]`, `date` (all `2026-09`) | `/notes/{slug}` (shared) |
| Professional experience (journey / resume) | `C/journey.ts`: `JOURNEY_NODES` `:325-466`, `JOURNEY_SCENES` `:157`, `EXPERIMENTS` `:599`, `ASK_ANSWERS` `:973`; resume renders the same nodes (`APP/(shared)/resume/page.tsx:4-5`) | 9 nodes, 11 scenes, 11 experiments, 10 Q&A / EN only | `id` (`n-tech` … `n-quantiviq`) | Node: `era`, `layer`, `title`, `thesis`, `evidence[{kind,detail,basis,href?}]`, `capabilities[]`, `artifacts[]`, `connections[]`, `source` (`journey.ts:80-91`). Evidence classification: `EvidenceKind` 10 values (`:17-27`), `EvidenceBasis` 5 (`:29`), `Verdict` 10 (`:39-49`, 8 shown `:734-742`) | `/journey`, `/resume` (shared) |
| Open source | `C/openSource.ts:12-66` (`OPEN_SOURCE_ITEMS` 5), `:68-150` (`FORK_ITEMS` 8) | 13 / EN only | `slug` | `name`, `url`, `kind` (own-original\|own-fork\|curated), `description`, `language?`, `license?`, `role` | `/open-source` (shared) |
| Principles | `C/principles.ts:6-57` | 10 / EN only | — (title) | `title`, `body` | `/profile`, `/engineering` |
| Capabilities | `C/capabilities.ts:8-71` | 4 groups, 30 items (7/7/7/9) / EN only | `title` | `category` (product\|ai\|systems\|engineering), `blurb`, `items[]` | `/profile`, `/engineering` |
| Engagement intents | `src/lib/lead/validate.ts:7` | 7 (hiring, diagnostic, rebuild-function, infrastructure, partnership, solution_request, other) / n/a | value | — | `/{locale}/contact?intent=` (`APP/[locale]/contact/page.tsx:31`) |
| Brand / site identity | `C/shared.ts:1-23` (`SITE`), `:25-31` (`BRAND`), `C/quantiviq.ts:7-15` (second `BRAND`) | 2 competing `BRAND` objects | — | see §2 row B1 | layouts import `shared.ts` (`APP/[locale]/layout.tsx:5`) |

### 1.2 Solutions — all 40 (id · domain · name EN · readiness · documented delivery path)

Readiness = `status` (`entries-a.ts:6`). "Delivery path" = `flagship` block present (`before/after/inputs/deliverables/faq`) **and** `STATUS_LABEL.flagship` = "Defined delivery path" (`index.ts:40-44`). The catalog fact strip calls these "offerings with a documented delivery path" (`APP/[locale]/solutions/page.tsx:63`).

| # | id | Domain | Name EN | Readiness | Delivery path |
|---|---|---|---|---|---|
| 1 | quote-desk | sales | QuoteDesk — Fast Quotation & Pricing Desk | flagship (`entries-a.ts:37`) | ✅ `entries-a.ts:50-62` |
| 2 | omnichannel-sales | sales | Omnichannel Sales Desk | flagship (`:67`) | ✅ `:80-92` |
| 3 | lead-qualification | sales | Lead Qualification Assistant | scoping (`:97`) | — |
| 4 | proposal-followup | sales | Proposal Follow-up Desk | scoping (`:111`) | — |
| 5 | intelligent-crm | sales | Intelligent CRM Assistant | scoping (`:125`) | — |
| 6 | wholesale-order-portal | sales | Wholesale Order Portal | scoping (`:139`) | — |
| 7 | sales-appointment-desk | sales | Sales Appointment Desk | scoping (`:153`) | — |
| 8 | reorder-assistant | sales | Reorder Assistant | scoping (`:167`) | — |
| 9 | cash-recovery | finance | Cash Recovery — Overdue Receivables Desk | flagship (`entries-b.ts:8`) | ✅ `:21` |
| 10 | financial-reconciliation | finance | Financial Reconciliation & Discrepancy Desk | flagship (`:38`) | ✅ `:51` |
| 11 | cashflow-intelligence | finance | Cashflow Intelligence | scoping (`:68`) | — |
| 12 | invoice-extraction | finance | Invoice & Document Extraction | scoping (`:85`) | — |
| 13 | payment-matching | finance | Payment Matching Desk | scoping (`:102`) | — |
| 14 | credit-risk-monitor | finance | Customer Credit Risk Monitor | scoping (`:119`) | — |
| 15 | commission-audit | finance | Sales Commission Audit | scoping (`:136`) | — |
| 16 | business-continuity | operations | Business Continuity Desk | flagship (`entries-c.ts:10`) | ✅ `:23-35` |
| 17 | legacy-automation | operations | Legacy Workflow Automation | flagship (`entries-c.ts:39`) | ✅ `flag()` wrapper, entry `:36-64`, detail `:52-64` |
| 18 | inventory-sync-monitor | operations | Inventory Sync & Discrepancy Monitor | scoping (`:68`) | — |
| 19 | order-exception-desk | operations | Order Exception Desk | scoping (`:85`) | — |
| 20 | purchase-order-automation | operations | Purchase Order Automation | scoping (`:102`) | — |
| 21 | supplier-intelligence | operations | Supplier Intelligence | scoping (`:119`) | — |
| 22 | document-approval | operations | Document Approval Workflow | scoping (`:136`) | — |
| 23 | catalog-enrichment | operations | Product Catalog Enrichment | scoping (`:153`) | — |
| 24 | persian-voice-operator | cx | Persian Voice Operator | flagship (`entries-d.ts:10`) | ✅ `:23-35` |
| 25 | customer-support-copilot | cx | Customer Support Copilot | scoping (`:39`) | — |
| 26 | complaint-resolution | cx | Complaint Resolution Desk | scoping (`:56`) | — |
| 27 | returns-automation | cx | Returns & Claims Automation | scoping (`:73`) | — |
| 28 | customer-selfservice | cx | Customer Self-Service Portal | scoping (`:90`) | — |
| 29 | private-knowledge-ai | enterprise | Private Knowledge AI | flagship (`entries-d.ts:110`) | ✅ `flag()` wrapper, entry `:107-135`, detail `:123-135` |
| 30 | contract-intelligence | enterprise | Contract Intelligence | scoping (`:139`) | — |
| 31 | policy-assistant | enterprise | Policy Assistant | scoping (`:156`) | — |
| 32 | executive-intelligence | enterprise | Executive Intelligence Brief | scoping (`:173`) | — |
| 33 | workflow-orchestration | enterprise | Governed Workflow Orchestration | scoping (`:190`) | — |
| 34 | agent-ready-commerce | commerce | Agent-Ready Commerce Foundations | scoping (`:210`) | — |
| 35 | competitor-monitoring | commerce | Competitor Monitoring Brief | scoping (`:227`) | — |
| 36 | pricing-intelligence | commerce | Pricing Intelligence | scoping (`:244`) | — |
| 37 | seller-onboarding | commerce | Seller & Partner Onboarding | scoping (`:261`) | — |
| 38 | catalog-syndication | commerce | Catalog Syndication | scoping (`:278`) | — |
| 39 | sales-forecasting | commerce | Sales Forecasting Desk | scoping (`:295`) | — |
| 40 | multichannel-order-management | commerce | Multichannel Order Desk | scoping (`:312`) | — |

Totals: **40 solutions · 8 flagship · 32 scoping · 6 domains** (sales 8, finance 7, operations 8, cx 5, enterprise 5, commerce 7). All 40 have a `PROFILES` row in `detail-content.ts` (40 keys, lines 33-274); `getSolutionDetail` throws for a missing id (`:288-289`).

`Observed` nuance: "documented delivery path" is a *label*, not a data field. Flagship `deliverables` (`entries-a.ts:54`) is a prose sentence; `detail.deliverables[]` is a 3-item list for **every** solution including scoping ones (`detail-content.ts:36`). So scoping pages also render a "Proposed deliverables" list (`APP/[locale]/solutions/[slug]/page.tsx:201`), softened only by the boundary text (`detail-content.ts:277-282`).

---

## 2. Duplication map

Legend for "Canonical": **LIVE** = what pages actually render today; **REC** = recommended single source.

| # | Concept | Locations (file:line) | What differs | Canonical |
|---|---|---|---|---|
| D1 | **Operating loop** | (a) `SYSTEM_FLOW` 7 steps Signal→Retrieve State→Decide→Authority Check→Act→Measure→Learn: `C/quantiviq.ts:65-73`, `C/i18n/en.ts:326-334`, `C/i18n/fa.ts:326-334`, header comment `CMP/LearningLoop.tsx:5`; (b) `LOOP_STEPS` 6 steps Observe→Understand→Decide→Act→Measure→Learn: `C/quantiviq.ts:284-291` (unimported); (c) `BRAIN_LOOP` 7: Observe→Understand→Act→Measure→Reflect→Learn→Reuse `C/journey.ts:866-868`; (d) `JOURNEY_LOOP` 6: Question→Build→Real conditions→Measure→Fail/Abstain/Learn→Change the system `:126-133`; (e) `ENGAGEMENT` 7 MAP→…→EXPAND `C/quantiviq.ts:401-409` / `en.ts:447-455`; (f) simulator new path SIGNAL→CONTEXT ASSEMBLY→COMPANY BRAIN→AGENTS→AUTHORITY GATE→ENTERPRISE SYSTEMS→EVALUATION→(brain) `C/simulator.ts:127-133`; (g) explore meta "evidence, decision, human authority, action and learning" `en.ts:15` | (a) and (g) are the only "signal → knowledge/state → authority → action → learning" shapes; (a) has 7 nodes with "Decide" and "Retrieve state" split. **The literal five-stage phrase "Signal→Knowledge→Authority→Action→Learning" does not occur anywhere in `src/` or `docs/`** (grep: 0 hits) — `Unknown` as a named artifact; closest is (g). | (a) `en.ts/home.flow` is LIVE on homepage (`APP/[locale]/page.tsx:40,78`) and /system (`system/page.tsx:80`). REC: keep (a); delete (b); rename (g) to match (a). |
| D2 | **"Eight-layer OS" vs other layer stacks** | (a) 8 OS layers Governance & Access · Human Authority · Control Plane · Workflow · Agent Runtime · Company Brain · Data Plane · Tool Layer: `C/quantiviq.ts:136-201` + `C/i18n/en.ts:432-441` (+fa) — LIVE on /system (`system/page.tsx:51,56`), meta says "Eight layers" (`en.ts:112`); (b) 8 simulator layers Organization design · Authority · Workflows · Agents · Model router · Company brain · Tools · Evaluation: `C/simulator.ts:183-200`; (c) 7 living layers design · workflows · runtime · router · brain · tools · learning: `C/living-organization.ts:6-31`, "Seven connected layers" (`:49`) — LIVE on homepage anatomy; (d) 7 `QUANTIVIQ_STACK` same as (c): `C/journey.ts:910-918`; (e) 5 topology bands Human Authority · Control Plane · Humans·Agents·Workflows · Company Brain · Enterprise Systems: `C/quantiviq.ts:52-58`, "five canonical topology bands" `CMP/OrgTransform.tsx:255`; (f) 11 `DSH_BLOCKS` `C/journey.ts:849-852`; (g) 8 career layers `JOURNEY_LAYERS` `:135-144` ("Eight layers of scope" `en.ts:301`); (h) 5 OSS layers `oss.json` | (a) has no router/evaluation; (b)/(c) have no governance/control-plane/data plane; (c) and (a) are both on the homepage tree (/) vs /system. Names differ for the same thing: "Agent Runtime" (a) vs "Agents" (b) vs "Agent runtime" (c); "Company Brain" vs "Organizational brain" (c) vs "brain" (d). | Two LIVE 8-layer stacks (a on /system, b in simulator) and one LIVE 7-layer stack (c on /). REC: one typed `LAYERS` registry with a `surface` tag; (a) is the most complete. |
| D3 | **Seven-step method vs 3-stage engagement path vs 4-step concept id** | 7 steps `en.ts:447-455` / `C/quantiviq.ts:401-409`; 3 stages "Understand the workflow → Run a bounded pilot / Agree the scope first → Review before expanding" `C/solutions/detail-content.ts:294-305` (LIVE on every solution page `:189`); 3 stages "Understand → Scope and evaluate a pilot → Decide how to expand" `APP/[locale]/solutions/page.tsx:76-84` (LIVE catalog); services "process" prose per offer `en.ts:382,393,404,415`; concept id `map-redesign-build-govern` (4 words) with 7-step name `content/knowledge/concepts.json` | Three different engagement-process descriptions in the commercial tree alone; catalog and detail 3-stage lists are near-duplicates with different wording. | REC: `method.stages` for the commercial method; one shared 3-stage `ENGAGEMENT_PATH` consumed by both catalog and detail; fix concept id to `map-…-expand`. |
| D4 | **Engineering primitives list** | `PRIMITIVES` `C/quantiviq.ts:339-388` (status, statusKind, href) + `proof.items` `en.ts:467-473` (level, blurb) joined by key on /proof (`proof/page.tsx:38-54`); `FLAGSHIP_REPOS` `C/github.ts:316-325`; `PROJECTS` `C/projects.ts` (4, no company-brain); `OPEN_SOURCE_ITEMS` `C/openSource.ts:12-66` (5, +majid-systems); leadership rows `en.ts:256-289`; `CONVERGENCE_TRACKS`/`QUANTIVIQ_STACK` `C/journey.ts:905-918`; homepage `LIVING_LAYERS` statuses `C/living-organization.ts:12-30` | Five registries describe the same 4-6 systems with different membership (company-brain only in PRIMITIVES/leadership/living; smart-trader only in PROJECTS/OPEN_SOURCE) and different status vocabularies (see §4). | REC: `PROJECTS` for builder systems; a single `EVIDENCE` registry keyed by system id that proof/leadership/living all read. |
| D5 | **Company Brain definition** | "A shared memory that knows what the company knows — with epistemic state…" `C/quantiviq.ts:183`/`en.ts:438`; "Knowledge with evidence, sensitivity and revision history. A personal Brain instance is documented in daily use; the organization-wide layer is the broader design" `C/living-organization.ts:23`; "Persistent institutional intelligence with provenance. Knows what it knows, what changed, what failed…" `C/simulator.ts:106`; 7 `BRAIN_LAYERS` `C/journey.ts:870-878`; demo legend OBSERVED/VERIFIED/UNKNOWN/STALE/SUPERSEDED/PATH `C/quantiviq.ts:270-277`; boundary "live trading decision loop still does not directly consume Brain memory" `C/journey.ts:898-899` | Only (living) states that the org-wide brain is a *design* while a *personal* instance is in use; (quantiviq) and (simulator) describe the org-wide brain in present tense as if it exists. | REC: living-organization wording (most honest) as the canonical definition. |
| D6 | **Agent Runtime / DSH definition** | "Agents run in a governed runtime: scheduled, scoped…They inherit procedure from the brain and authority from the control plane" `C/quantiviq.ts:175`/`en.ts:437`; "Bounded missions, checkpoints, budgets and recorded failures. The existing runtime is documented through its builder's operational account" `C/living-organization.ts:17`; "DeepSeek Harness deployment running multi-stage missions…" `C/quantiviq.ts:353`; `DSH_BLOCKS` 11 `C/journey.ts:849-852`; capability items `C/capabilities.ts:29-37` | Generic design definition vs DSH-specific attestation vs 11-block inventory; no shared term list. | REC: one `AGENT_RUNTIME` definition + status field. |
| D7 | **Human Authority / Workflow / Governance definitions** | Governance = "what agents may do alone" (`en.ts:433`), Human Authority = "direction, judgment, thresholds" (`:434`), Workflow = "processes as executable flows" (`:436`); living: design = "who owns the outcome, who may decide…" (`C/living-organization.ts:10-12`), workflows = "explicit steps, shared context and visible handoffs" (`:13-15`); simulator node cards "HUMAN AUTHORITY / CONTROL PLANE / WORKFLOWS" `C/simulator.ts:84-86,100-102`; principle "INTELLIGENCE IS NOT AUTHORITY" `en.ts:431`, `C/simulator.ts:163`; principles #3 `C/principles.ts:18-21`; concept `intelligence-not-authority` `concepts.json` | Governance (OS) ≈ Organizational design (living) — same role, different name; "Workflow Layer" vs "Workflow orchestration"; authority principle is stated in 5 places with 4 wordings. | REC: OS layer names (D2a) + one `AUTHORITY_PRINCIPLE` string. |
| D8 | **Services vs method vs solutions** | 4 services `en.ts:373-418` (deliverables as prose, `intent` per offer); 7-step method `en.ts:447-455`; 40 solutions with `deliverables[]` (`detail-content.ts`); `ENGAGEMENT.close` "Support, data & reporting, sales operations…" `C/quantiviq.ts:410` vs `method.close` "Support, reporting and sales operations…" `en.ts:456` | "Rebuild One Function" (service) and the method are the same offer described twice; `ENGAGEMENT.close` (unimported) and `method.close` (LIVE) differ by one item ("data &"). | LIVE: `en.ts`. REC: delete `ENGAGEMENT` from `quantiviq.ts`. |
| D9 | **Repeated deliverable lists** | `flagship.deliverables` (sentence, 8 solutions, e.g. `entries-a.ts:54`) + `detail.deliverables[]` (3 items × 40, `detail-content.ts`) — both rendered together (`[slug]/page.tsx:201`); `flagship.inputs` + `detail.inputs[]` likewise (`:200`); services `deliverables` (`en.ts:380,391,402,413`); project `whatIBuilt[]` (`projects.ts`); `CAPABILITIES.items` (`capabilities.ts`) | Two deliverable fields per flagship solution with overlapping content (e.g. quote-desk: "deployment with approval workflow, training and support" vs "Team handover and operating guide"). | REC: `detail.*` arrays; fold `flagship.inputs/deliverables` prose into `boundary` or drop. |
| D10 | **Closing CTA clusters** | Homepage: "Explore Quantiviq" → `/explore#simulator`, "Discuss your organization" → `/contact` (`C/living-organization.ts:79`, `APP/[locale]/page.tsx:100`); `/system` → `/contact` (`system/page.tsx:107`); `/method` "Discuss your function" → `/contact` (`en.ts:457`, `method/page.tsx:58`); `/proof` → `/journey`, `/profile` (`proof/page.tsx:97-98`); `/about` → `/mind` (primary), `/solutions/find`, `/journey`, `/profile` (`about/page.tsx:70-75`); `/services` → `contact?intent=` ×4 (`services/page.tsx:74`); insights index → `/contact` (`insights/page.tsx:154`); solution page → `/request` ×3 (hero `:131`, aside `:230`, closing `:257`); finder → `/request?src=finder`, `contact?intent=other&src=finder` (`SolutionFinder.tsx:137,149`); leadership → `contact?intent=hiring` ×2, `/mind` ×2, `/services` (`leadership/page.tsx:67-211`); dead: `FINAL_CTA` "Start an Organization Diagnostic" `C/quantiviq.ts:416-422`, `HERO.ctaPrimary` "EXPLORE THE SYSTEM" `:26`, `ENGAGEMENT.cta` "Rebuild one function" `:411`, `ROOT_NAV_CTA` "Rebuild a Function →" `C/shared.ts:42`, `SIM_FINAL_CTA` "EXPLORE THE ORGANIZATION OS" `C/simulator.ts:243`, `JOURNEY_FINAL` `C/journey.ts:939-941` | At least 6 labels for the same `/contact` action ("Start a conversation", "Discuss your organization", "Discuss your function", "Discuss a transformation challenge", "Describe your problem", "Rebuild one function"); `/contact` links from /system, /method, /insights carry **no `intent`** while /services and /leadership do. | LIVE: each page's own. REC: a `CTA` registry keyed by intent; every `/contact` link passes `intent`. |
| D11 | **Brand identity** | `SITE` `C/shared.ts:1-23` (title via `BRAND`); `BRAND` `C/shared.ts:25-31` title "Quantiviq — Design the Company Around Better Decisions", ogImage `/og/quantiviq-og.png`; `BRAND` `C/quantiviq.ts:7-15` title "Quantiviq — Rebuild the Company for the Agentic Era", tagline "AI-native organization transformation", ogImage `/og-quantiviq.svg` (unimported); `meta.home` `en.ts:100` = shared BRAND title; hero tagline `en.ts:213` "AI-NATIVE ORGANIZATION DESIGN" | Two BRAND titles and two OG images; only `shared.ts` is live in layouts (`APP/[locale]/layout.tsx:38-39`). | LIVE: `shared.ts`. REC: delete `quantiviq.ts BRAND`. |
| D12 | **Latency taxonomy** | `LATENCY_FORMS` `C/quantiviq.ts:90-121` (5, with `key`) and `home.latencyForms` `en.ts:319-325` (5, no key; "in retros" vs "in retros and documents") | Minor wording drift; quantiviq copy unimported. | LIVE: `en.ts` (Observed: not rendered on the current homepage — homepage imports only `livingContent` and `home.flow`, `page.tsx:6,40`). |
| D13 | **Honesty note (Smart Trader)** | `PRIMITIVES_HONESTY` `C/quantiviq.ts:393-394`; `home.honesty` `en.ts:347`; `profile/page.tsx:237-239` | Same fact (feed froze 2026-09-23) in three hand-written copies. | LIVE: `home.honesty` on /proof (`proof/page.tsx:93`). |
| D14 | **Founder bridge line** | `PROOF_BRIDGE.line` `C/quantiviq.ts:322` "two careers, restructured companies…"; `home.bridgeLine` `en.ts:349` "two careers: restructured companies…" | Punctuation drift only. | LIVE: neither on current homepage (Inferred from `page.tsx` imports). |
| D15 | **Phoenix numbers** | 39,538 / 0 / $0: `en.ts:471`, `C/journey.ts:781-786`, `APP/(shared)/profile/page.tsx:235` | Consistent; three copies. | REC: `PHOENIX_NUMBERS` as source. |

Dead/unrendered content found while mapping (`Observed`, by import grep): `C/home-guide.ts` + `CMP/HomeStartGuide.tsx`; `CMP/solutions/FeaturedSolutions.tsx` (hardcodes "All 40 solutions", `:49`); `ROOT_NAV`, `ROOT_NAV_CTA`, `BUILDER_LINK` (`C/shared.ts:34-54`); `LOOP_OLD/LOOP_NATIVE/LOOP_CAPTION`, `OS_INTRO`, `SYSTEM_FLOW_CAPTION`, `PRIMITIVES_NOTE` in `C/quantiviq.ts`.

---

## 3. Solution finder

| Question | Answer | Evidence |
|---|---|---|
| Where | `CMP/solutions/SolutionFinder.tsx` (client) mounted by `APP/[locale]/solutions/find/page.tsx:40`; scoring in `C/solutions/index.ts:195-208` | `Observed` |
| Inputs | Q1 **outcome** (5 keys: sales, cash, operations, cx, knowledge — `index.ts:104-110`); Q2 **bottleneck** (41 labelled keys `index.ts:123-165`, shown as the curated group for the chosen outcome `:168-174`; 8-key compact list only when no outcome `:190`); Q3 **business type** (5 keys: distributor, manufacturer, service, online, enterprise `:111-117`) | `Observed` |
| Gating | Results require `outcome && (bottleneck || type)` (`SolutionFinder.tsx:28`); picking a new outcome clears an out-of-group bottleneck (`:32-38`) | `Observed` |
| Scoring / weights | `score = 2·outcome + 2·bottleneck + 1·type`; keep `score ≥ 2`; sort by score ↓, then reasons count ↓, then id ↑; return top 3 (`index.ts:195-208`). Deterministic, no LLM (`:103`). Tie-break by id means alphabetical order decides which score-2 solutions appear. | `Observed` |
| Canonical registry? | **Yes** — `finderMatch` maps over `SOLUTIONS` (`index.ts:197`); no second list. Labels come from `OUTCOME_OPTIONS/TYPE_OPTIONS/BOTTLENECK_LABELS` in the same file. | `Observed` |
| Can all 6 domains be recommended? | **Not as domains.** Category is not scored. Reachability by tag: sales 17 solutions, operations 16, cash 9, cx 6, knowledge 6 (Inferred from the 40 `tags:` lines). Commerce Intelligence (7) is reachable only through shared tags: agent-ready-commerce via dirty-catalog; pricing-intelligence via pricing-errors; sales-forecasting via forecast-guesswork; multichannel-order-management via order-chaos; competitor-monitoring, seller-onboarding, catalog-syndication via **outcome-only** (their bottlenecks `market-blindness`, `slow-onboarding`, `channel-copies` are labelled but absent from every `BOTTLENECK_GROUPS` list, `index.ts:168-174`). With outcome-only answers those three compete in a 17-way alphabetical tie for 3 slots (`competitor-monitoring`, `pricing-intelligence`, `seller-onboarding` sort after `agent-ready-commerce`, `catalog-*`, `commission-audit`). | `Inferred` |
| "Why this matches" labels | `reasons.push(bottleneckOptions().find(...)?.label ?? {en: key, fa: key})` (`index.ts:201`). `bottleneckOptions()` with no argument returns 8 keys (`:190`), so 33 of 41 bottlenecks render the raw id (e.g. "Why this matches: pricing-errors"). Contradicts the closure comment at `:119-122`. | `Observed` (code path); UI not rendered in this audit |
| Result links | Detail `/{locale}/solutions/{id}` (`SolutionFinder.tsx:128,134`); request `/{locale}/solutions/{id}/request?src=finder` (`:137`); fallback `/{locale}/contact?intent=other&src=finder` (`:149`). Request page reads `searchParams.src` (`APP/[locale]/solutions/[slug]/request/page.tsx:34,52`). | `Observed` |
| URL state | **None.** Answers live in `useState` (`:20-23`); find page takes no `searchParams` and is statically generated (`find/page.tsx:8-10`); catalog browser search/category also stateless in URL (`CMP/solutions/SolutionsBrowser.tsx:15-16`). Only outbound links carry `src`/`intent`. | `Observed` |
| Analytics | `solution_finder_start` + `solution_finder_complete` with outcome/bottleneck/type (`:42-43`); privacy copy says only anonymous category totals are counted (`index.ts:91`). | `Observed` |
| Edge | Empty result copy exists (`:119-122`); `bottleneckOptions` pads groups <4 with general keys (`:188`) — no group is currently <4 (min 6) so the branch is dead. | `Inferred` |

---

## 4. Evidence consistency (status / claims per system)

Vocabularies in play: `ProjectStatus` (`C/projects.ts:2-10`), primitive `status`/`statusKind` (`C/quantiviq.ts:334-335`), `level` PUBLICLY VERIFIED · OWNER-ATTESTED · DEMONSTRATION (`en.ts:463`), `EvidenceKind` (`C/journey.ts:17-27`), living `status` strings (`C/living-organization.ts:7`), lab verdicts VALIDATED · NOT_ESTABLISHED (`C/lab/en.ts:309-316`).

### Company Brain
| Claim | Where | Note |
|---|---|---|
| status `IN DAILY USE`, proof "A personal-brain instance is in daily operational use" | `C/quantiviq.ts:344-345`; `en.ts:468` (`level: OWNER-ATTESTED`) | Consistent across proof. |
| "Personal instance in daily use … the organization-wide layer is the broader design" | `C/living-organization.ts:23-24` | Honest scope. |
| OS layer 06 described in present tense as a shared org memory | `C/quantiviq.ts:183`, `en.ts:438` | ⚠️ reads as deployed org-wide; only a personal instance is attested. |
| Simulator "COMPANY BRAIN: Persistent institutional intelligence…" counters known 31/unknown 4 | `C/simulator.ts:106,144` | Marked illustrative (`:20-23`). |
| "Learning system: Brain … governed writes, decay, rollback, abstention" `kind: LEARNING SYSTEM` | `C/journey.ts:443` | Boundary stated at `:898-899`. |
| Research loop ≠ trading loop | `C/journey.ts:898-899` | — |

### Agent Runtime / DeepSeek Harness
| Claim | Where | Note |
|---|---|---|
| status `PRODUCTION` · `OWNER-ATTESTED` — "DeepSeek Harness deployment running multi-stage missions with checkpoints, budgets, and classification of every failure" | `C/quantiviq.ts:353-354`; `en.ts:469` | ⚠️ `statusKind: 'ok'` next to OWNER-ATTESTED. |
| meta.proof: "production agent runtime" | `en.ts:120` | Amplifies attestation into a public-sounding fact. |
| "Builder-attested runtime … documented through its builder's operational account" | `C/living-organization.ts:17-18` | 🔁 more careful wording than /proof. |
| leadership: "Production agent kernel, MIT-licensed LLM router, engineering harness" chip VERIFIED | `en.ts:269` | "Production agent kernel" = UEA (a reference impl, see below). |
| journey `kind: PRODUCTION` attached to **Phoenix** under the AGENT RUNTIME node | `C/journey.ts:426` | ⚠️ retired system tagged PRODUCTION. |
| capabilities "Agent architecture and operating kernels / harnesses" | `C/capabilities.ts:31-33` | No status. |

### Model Router (free-best-router)
| Claim | Where | Note |
|---|---|---|
| `status: 'released'`, `statusLabel: 'MIT · v0.1.0 released'`, "52 deterministic unit tests" | `C/projects.ts:199-200, 216` | Canonical. |
| `MIT · v0.1.0` · PUBLICLY VERIFIED — "deterministic test suite, CI green" | `C/quantiviq.ts:362-363`; `en.ts:470` | "CI green" is a point-in-time claim, no date. |
| "Public implementation" (living); "Model router" layer in simulator/journey | `C/living-organization.ts:21`; `C/simulator.ts:192` | Consistent. |
| `openSource.ts` description also claims "52 deterministic unit tests, GH Actions CI, DeepSeek Harness integration" | `C/openSource.ts:19` | Duplicate of projects.ts. |
| GitHub fallback: 0 stars, pushed 2026-09-03 | `C/github.ts:111-115` | journey says "GH live-verified (3★)" (`C/journey.ts:416`) — ⚠️ stale fallback vs newer live count; both unverifiable offline (`Unknown` which is current). |
| Dates: project started **2026-08** (`projects.ts:281`) vs journey node era **2025** (`journey.ts:404`) | — | ⚠️ contradiction. |

### Phoenix
| Claim | Where | Note |
|---|---|---|
| `status: 'retired'`, "Retired 2026-09-17 — disciplined shutdown, measured negative result" | `C/projects.ts:47-48`; `currentState` `:109-110` | Canonical (comment `C/quantiviq.ts:372` agrees). |
| `RETIRED 2026-09-17` · PUBLICLY VERIFIED; 39,538 / 0 / $0 | `C/quantiviq.ts:371-377`; `en.ts:471`; `C/journey.ts:781-786`; `profile/page.tsx:235` | Consistent. |
| ⚠️ "Production-grade, AI-assisted financial intelligence and execution system for Arbitrum. Public defaults remain safe; production secrets and activation authority live server-side." — no retirement | `C/openSource.ts:41` | Stale. |
| ⚠️ GitHub fallback description "Production-grade…" ; `archived: false`; topics include `retired`,`case-study` | `C/github.ts:60-62,73,79` | Mixed. |
| ⚠️ project `topics` include `production-ready` | `C/projects.ts:122` | Stale topic. |
| ⚠️ Notes (all dated 2026-09, pre-retirement) use present tense: "Phoenix exists to make that sentence structurally true", "Phoenix separates the signal from the authority to act", "Phoenix models every one of those", "A Phoenix release is not a code merge…" | `C/notes.ts:19,22,37,51`; also `:25,40,54,83,157` `relatedProjects: ['phoenix']` | No retirement note on /notes pages. |
| `PHOENIX_CLAIMS`: containers up ✓, healthy ✓, ready to act ✗, edge ✗, makes money ✗ | `C/journey.ts:773-779` | Consistent with negative result. |
| `kind: 'PRODUCTION'` | `C/journey.ts:426` | ⚠️ see above. |
| architecture.tsx diagrams (13-step pipeline, 11 invariants) in present tense | `C/architecture.tsx:83-107, 113-126` | Design artifact; acceptable. |
| "six verbs, eleven invariants" | `C/notes.ts:153` | 11 invariants ✓ (`architecture.tsx:115-125`); "six verbs" `Unknown`. |

### Universal Engineering Agent
| Claim | Where | Note |
|---|---|---|
| `reference-implementation`, "MIT · reference implementation", "31 self-tests" | `C/projects.ts:287-288, 302` | Canonical. |
| `MIT · REFERENCE` · PUBLICLY VERIFIED | `C/quantiviq.ts:383-384`; `en.ts:472` | Consistent. |
| "9-stage operating kernel" | `C/projects.ts:296`; `C/architecture.tsx:70-73` (9 incl. hygiene); `C/notes.ts:153` "nine stages" | ⚠️ `C/journey.ts:831-834` `UEA_LIFECYCLE` lists **8** (no hygiene); `C/notes.ts:124` lists **8**. |
| "Featured on the DSH 'Show Your Plugins!' board" | `C/projects.ts:259, 347` | `Unknown` (external). |
| Dates: started 2026-08 (`projects.ts:365`) vs journey era 2025–2026 (`journey.ts:420`) | — | ⚠️ same era issue as router. |

### Smart Trader
| Claim | Where | Note |
|---|---|---|
| `status: 'archived'`, "Archived · data frozen 2026-09-23", last event 2026-09-23T13:35:37Z | `C/projects.ts:131-132, 189-190` | Canonical. |
| "deliberately absent from this list … stays archived under the builder profile — not presented as evidence" | `C/quantiviq.ts:393-394`; `en.ts:347` | Consistent. |
| profile: "archived — its production data stream froze on 2026-09-23 … preserved unchanged as a case study rather than presented as live" | `profile/page.tsx:237-239` | Consistent. |
| ⚠️ open-source description: "Algorithmic trading system with FastAPI backend, multi-provider market data, behavior intelligence, ADX/ATR-gated decision engine, staged deployment." — present tense, no archive note | `C/openSource.ts:51` | Stale. |
| ⚠️ GitHub fallback `archived: false`; description present tense | `C/github.ts:89-92` | Stale. |
| ⚠️ Project body present tense: "A staged deployment (production + staging subdomains…)", "No silent refactors of the live engine", "systemd services: smarttrader-api…" | `C/projects.ts:144, 158, 171` | Inside an archived record; statusLabel carries the caveat. |
| ⚠️ Notes: "Smart Trader started as a strategy and became a product when the constraint 'must run for real every day' was added", "Smart Trader treats the dashboard as a contract" | `C/notes.ts:94, 139` | No archive note. |
| ⚠️ architecture.tsx diagram in present tense | `C/architecture.tsx:17-31` | Design artifact. |
| journey: decision-systems evidence cites Sentinel, legacy audit, M16 — not Smart Trader by name; artifact links smart-trader repo | `C/journey.ts:391-398` | OK. |

### Decision Intelligence Laboratory (Quantiviq Sentinel)
| Claim | Where | Note |
|---|---|---|
| "real paper-only decision system … nine experts, two frozen model heads, five policy gates" | `C/lab/en.ts:15, 20`; `en.ts:135-137` | Consistent with `types.ts:221-236`. |
| "LIVE EXECUTION OFF · LIVE CAPITAL OFF · PAPER SHADOW ONLY" | `C/lab/en.ts:24`; manifest `safety` `public/lab/manifest.json:10-14` | Consistent. |
| 18,600 logged decisions (`en.ts:261`) = manifest `decisions: 18600` (`:16`); 18,479 outcomes (`:18`) | — | ✓ |
| ⚠️ "16,000+ matured outcomes" (journey ×3) vs 18,479 outcomes in snapshot | `C/journey.ts:391, 550, 630`; `manifest.json:18` | Not contradictory ("16,000+") but inconsistent precision. |
| "Net trading profitability … NOT_ESTABLISHED"; "closed learning loop runs end-to-end … VALIDATED" | `C/lab/en.ts:309-316` | Self-consistent. |
| "Four of five to date were rejected" | `C/lab/en.ts:338`; manifest `experiments: 5` | ✓ |
| Snapshot generated 2026-10-22, window 7 days; "aging snapshot" copy exists | `manifest.json:5, 23`; `C/lab/en.ts:52-53` | Live-site freshness `Unknown` (no network). |
| Stack atlas "Research & recommendation — not deployed Quantiviq services" | `en.ts:68`; `oss.json` `status` | ✓ |

---

## 5. Solution detail template (`APP/[locale]/solutions/[slug]/page.tsx`)

| Section (anchor) | Lines | Data fields that feed it | Notes |
|---|---|---|---|
| Breadcrumb | 117-121 | `CATEGORIES`, `s.title` | |
| Hero: category eyebrow, status badge, h1, lede, **CTA #1** "Request This Solution", anchor link, status hint | 122-137 | `s.category`, `s.status`, `STATUS_LABEL`, `s.title`, `s.oneLiner`, `SOLUTION_UI.cta` (`index.ts:53`) | `SolutionVisual` by category (`:136`) |
| Section nav (5 anchors) | 138-144 | — | overview · workflow · delivery · evaluation · questions |
| **#overview** — problem, "Teams this is designed for", capability grid (numbered), intended outcome | 148-163 | `s.problem`, `s.buyer`, `s.capabilities[l]`, `s.outcome`, `SOLUTION_UI.capsLabel` | |
| **#workflow** — illustrative scenario (context / workflow / result), before/after (flagship only), engagement path (3 stages) | 165-194 | `detail.scenario`, `s.flagship.before/after`, `detail.stages` (`detail-content.ts:294-305`), `SOLUTION_UI.beforeLabel/afterLabel` | Disclaimer "not a customer case study" (`:170`) |
| **#delivery** — inputs list (+ flagship prose note), outputs list (+ flagship prose note), scope/responsibilities boundary | 196-204 | `detail.inputs`, `detail.deliverables`, `s.flagship.inputs/deliverables`, `detail.boundary` (`BOUNDARIES[category]`) | Two deliverable sources rendered together (D9) |
| **#evaluation** — measures list + measures note | 206-211 | `detail.measures` | No numbers/targets in data (by design) |
| **#questions** — FAQ | 213-217 | `[...s.flagship.faq, ...detail.faq]` de-duplicated by question (`:92-93`) | Flagship: 2 + 3 = 5; scoping: 3 generic (`detail-content.ts:307-316`) |
| Aside "at a glance": status, start, control, timing, **CTA #2**, note, back link | 220-234 | `s.status`, page-local `t.*Value` strings (`:66-67, 85-86`) | Same `requestHref` |
| Related solutions | 237-244 | `s.related` → `getSolution` | |
| Related research | 246-253 | `s.articles` (ids with numeric prefix) → `getArticleBySlug(strip prefix)` (`:95-100`); registry `index.ts:210-216` | Falls back to EN article on FA (`:98-99`) |
| **CTA #3** "The next step — Does this problem sound familiar?" + request note + button | 255-258 | `SOLUTION_UI.requestNote` (`index.ts:75-78`), `SOLUTION_UI.cta` | |

Sections the brief lists that are **not** present as data or DOM: *user* (exists as `buyer` → "Teams this is designed for"), *authority* (only the category-level `boundary` sentence; no per-solution authority field), *readiness* (only the `status` badge + hint; no checklist), *evidence* (none — no customer evidence, case or metric field on any solution), *research* (exists, via `articles`).

CTA inventory on one detail page (Observed): hero button (`:131`), aside button (`:230`), closing button (`:257`) — all "Request This Solution" → `/{locale}/solutions/{id}/request`. Card/finder wording for the same route: "Discuss my need" (`CMP/solutions/SolutionsBrowser`→`SolutionCard.tsx:29`, `SolutionFinder.tsx:138`), aria-label "Discuss {title}" (`SolutionCard.tsx:28`), "بررسی نیاز من"; request page h1 "Let's start with your need." (`request/page.tsx:45`), reassurance "No account, no payment and no commitment to buy." (`:51`) vs `requestNote` "No payment or account is needed…" (`index.ts:76`) vs finder `lead` privacy paragraph (`index.ts:91`) vs `SOLUTION_UI.confirmation` (`:80-83`).

Indexability: flagship `index:true`, scoping `noindex,follow` (`:25`); JSON-LD `Service` always uses EN title/description regardless of locale (`:104-110`).

Request flow: `request/page.tsx` passes `searchParams.src` to `SolutionRequestForm` (`:52`), which submits `intent: 'solution_request'` (`CMP/solutions/SolutionRequestForm.tsx:126`).

---

## 6. Not known / not verified

- Production site state (https://quantiviq.xyz) — no network in this audit; all "LIVE" above means "rendered by the source on this branch".
- Contents of `public/lab/snapshot.labpack` (gzip; not decoded) and `.cached-github.json` (git-ignored).
- "six verbs" (`C/notes.ts:153`), "Show Your Plugins!" board (`C/projects.ts:259`), current GitHub star counts.
- Whether the 5-stage "Signal→Knowledge→Authority→Action→Learning" exists as an artifact outside this repo (0 grep hits in `src/` and `docs/`).
