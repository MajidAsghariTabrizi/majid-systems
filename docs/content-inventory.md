# Content inventory — quantiviq.xyz (Stage 1)

**STATUS: INVENTORY COMPLETE — 14 content types, 0 fabricated-proof items found, 4 gaps against the brief.** Source: typed registries under `src/content` (Observed at `63112b2`), live copy from the 2026-12-16 crawl, GitHub REST API. Classifications are Inferred from copy and registry fields unless marked Observed.

## 1. Content system

There is no CMS and no Markdown. Content lives in 35 TypeScript files + 1 TSX under `src/content`: `solutions/` (40 entries in 4 files, a 25 KB index, 60 KB of detail copy), `insights/`, `knowledge/`, `lab/`, `projects.ts`, `openSource.ts`, `notes.ts`, `journey.ts`, `quantiviq.ts`, `living-organization.ts`, `mind-pilots.ts`, `model/index.ts`, `nav.ts`, and `i18n/` dictionaries (EN 36 KB, FA 52 KB). A status field (draft / needs review / approved / published / archived) does not exist; every registry entry is published.

## 2. Inventory and classification

Classification labels follow the brief: **A** accurate and useful · **P** accurate but poorly presented · **D** duplicated · **O** outdated · **U** unsupported · **T** technically interesting, commercially unclear · **C** suitable for a case study · **R** suitable for an article · **G** better suited to GitHub or a personal profile.

### 2.1 Navigation and offer

| Item | Count | What it is | Class | Decision |
|---|---:|---|---|---|
| Primary nav | 5 groups, 26 links | Solutions (9) · Approach (4) · Evidence (5) · Knowledge (4) · About (5) | P | Reduce to Home · What We Do · Work · Insights · About; Contact as CTA |
| Solutions catalogue | 40 | Proposed engagements in 6 areas (Sales 8, Finance & Cash 7, Operations 8, Customer Experience / Enterprise AI / Commerce Intelligence 17); each has readiness, workflow, deliverables, evaluation, FAQ | P, T | Keep all URLs; regroup under 3 pillars; owner confirms deliverability |
| Solution finder | 1 tool | 4-question recommender (`/solutions/find`, noindex, 112 words) | A | Keep; relabel |
| Request pages | 40 × 2 | Pre-filled lead forms per solution | P | Keep URLs; unify with the contact flow |
| Services | 4 paths | AI Opportunity Diagnostic · Rebuild One Function · Agent & Intelligence Infrastructure · AI Transformation Partnership | A, P | Becomes the "What We Do" hub with 3 pillars |
| Method | 1 page | MAP → REDESIGN → BUILD loop (237 words) | P | Becomes "How we work" (5 steps) |
| System | 1 page | Eight-layer operating model, interactive | T | Keep as engineering evidence; leave the primary nav |
| Simulator, Mind, Lab | 3 products | `/explore` (4 synthetic scenarios), `/mind` (pilot plan + sourced chat), `/lab` (read-only observatory over the frozen Smart Trader system) | T, C | Keep as demos under Work |

### 2.2 Evidence and projects

| Item | Lifecycle · verification (registry) | Class | Decision |
|---|---|---|---|
| Phoenix — `/work/phoenix`, 1,376 words, 11 sections | retired 2026-09-17 · PUBLICLY_VERIFIED (contested: see C2) | C, O | Keep as the lead case study; relabel or publish a count artifact; add the brief's "what the count represents" section |
| Smart Trader — `/work/smart-trader`, 1,058 words | archived, data frozen 2026-09-23 · OWNER-ATTESTED | C | Keep |
| Free Best Router — `/work/free-best-router`, 926 words | released v0.1.0 · PUBLICLY_VERIFIED; GitHub MIT, 10 stars today | C | Keep; do not publish star counts (they change) |
| Universal Engineering Agent — `/work/universal-engineering-agent`, 888 words | reference implementation, MIT · PUBLICLY_VERIFIED | C | Keep as a compact card |
| Company Brain | personal instance in use · OWNER-ATTESTED; **no public repository** | T | Brief's "Brain" page can only be owner-attested; compact card |
| Agent Runtime (DeepSeek Harness) | in use, builder-operated · OWNER-ATTESTED | T | Compact card |
| Decision Intelligence Lab, Living Organization simulator | experimental, synthetic · DEMONSTRATION | T | Keep as demos |
| **Bandpass** — not on site | GitHub: MIT, v0.1, "Context compiler for AI agents" | C | Add. The brief's description ("inspect what a model receives") is inaccurate; use the README's |
| **Credence** — not on site | GitHub: MIT, v0.2.1, "evidence-first agent memory… a small, complete, honest kernel — not a platform" | C | Add as a compact card |
| The Gambler Trading Lab — not on site | GitHub: MIT, v1.2.0, "No profitable strategy claimed — the negative results are the product" | C, R | Candidate card; owner decision |
| Open-source list — `/open-source` | 13 entries: 5 own-original, 3 curated, 5 own-forks (Medusa, Payload, Saleor, v3-periphery, Arbitrum), roles labelled | A, P | Keep; forks stay compact |

### 2.3 Insights

20 articles, each published in EN and FA, 2,179–3,372 words, 11–14 H2 sections, each citing sources; plus an author page, an editorial methodology page and 5 topic hubs.

| Cluster | Articles | Class | Decision |
|---|---|---|---|
| "AI transformation" framing | ai-adoption-is-not-ai-transformation · why-ai-transformation-fails-without-change-management · who-owns-ai-transformation · the-ai-transformation-value-ledger · the-90-day-ai-transformation-roadmap · inside-an-ai-native-transformation-mission | A, D | Keep URLs; retitle away from the banned catch-all; consolidate overlapping intros |
| Agents and cost | the-real-cost-of-enterprise-ai-agents · the-agentic-mission-factory · agentic-ai-governance-by-design · ai-agent-evaluation-for-business-outcomes · prioritizing-high-value-ai-missions | A | Keep |
| Operating models | the-ai-native-product-operating-model · from-org-charts-to-orchestration-charts · designing-human-and-ai-product-teams · measuring-ai-value-beyond-productivity | A | Keep |
| Prototype to production | from-ai-prototype-to-production | A | Absorbs the brief's article 2 |
| Oversight | human-in-the-loop-vs-human-on-the-loop | A | Absorbs the brief's article 4 |
| Industry | agentic-ai-for-fmcg-commercial-operations · ai-native-supply-chain-decision-intelligence · recovering-revenue-inventory-pricing-promotions | A | Keep |
| Short pages | enterprise-ai-stack (576 words), methodology (602) | A | Keep |
| **Missing** | marketplace monetization and retail media (the brief's article 3) | — | New article; the only founder-specific topic with no coverage today |

The brief's article 1 ("AI Is Not a Strategy") overlaps `prioritizing-high-value-ai-missions` and `ai-adoption-is-not-ai-transformation`; publishing it as a new URL would compete with both.

### 2.4 Knowledge extras and founder content

| Item | Count | Class | Decision |
|---|---:|---|---|
| Book library — `/insights/books/*` | 10 titles × 2 locales, 239–305 words each, third-party books | P | Demote from the primary nav; add the 10 Persian pages to the sitemap |
| Field notes — `/notes/*` | 10 engineering notes, median 163 words, English only | G | Keep under Insights as a secondary list; add OG images |
| Journey — `/journey` | 41 nodes, 2,435 words, first-person career narrative | G | Link from the founder page; not from the primary nav |
| About — `/about` | 160 words | P | Rewrite as the company page |
| Leadership — `/leadership` | 635 words, audience "executives, founders & hiring teams" | P, O | Becomes the founder page; audience shift needs owner approval |
| Builder profile — `/profile` | 789 words; heading "Production systems, not side projects." | O | Reword the heading; link from founder page |
| Résumé — `/resume` | 395 words, print-to-PDF, no employers or dates listed | P | Executive profile + real PDF, only with verified facts |
| Privacy — `/legal/privacy` | EN + FA, ~256 words | A | Re-check against the form's data handling |

## 3. Searches for unsupported proof (Observed)

| Search | Hits in `src` | Result |
|---|---:|---|
| testimonial, trusted by, our clients, client logo, customer count, "N+ clients" | 0 | None published |
| Case-study wording | 6 | All refer to the owner's own systems |
| Lorem ipsum, TODO, TBD placeholders in live copy | 0 | None |
| Pages mixing Persian and Latin script unintentionally | 0 of 292 | None |

## 4. Gaps against the brief

1. No pillar pages (AI & Decision Intelligence · Product Strategy & Transformation · AI Product Engineering).
2. No "How we work" five-step page; the method page has three verbs.
3. No content on marketplace monetization or retail media — the founder's most distinctive commercial experience per the brief.
4. No content status workflow (draft / review / approved / published); nothing can be staged privately.

## 5. Not known

Whether each of the 40 solutions can be delivered as described; whether the 22 pages of numeric statements in articles are all correctly attributed (2 of 144 outbound references are dead); which founder facts the owner will approve for publication.
