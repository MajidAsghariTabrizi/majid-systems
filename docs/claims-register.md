# Claims register — quantiviq.xyz (Stage 1)

**STATUS: 32 claims registered — 11 approved to publish (2 with fixes noted), 16 require owner verification or a rewrite from the source, 1 needs owner approval, 4 must not be published.** Rule applied: a statement is not verified because it appears on the site or in the brief. Confidence: High = a public artifact or the owner's confirmed statement backs it · Medium = consistent copies or an attestation · Low = no evidence yet. "Verify" means `[OWNER VERIFICATION REQUIRED]`; the placeholder is never published.

## 1. Founder identity

| # | Claim | Current source | Evidence | Confidence | Publication status |
|---|---|---|---|---|---|
| F-1 | Majid Asghari Tabrizi is the founder of Quantiviq | `/about`, `/resume`; GitHub profile ("Founder of Quantiviq") | Consistent across site and GitHub | High | Approved |
| F-2 | Headline "Product Lead — AI — Systems" | `/resume` | Self-stated | Medium | Verify — confirm it is current |
| F-3 | "Experience in product leadership, marketplace operations and building AI systems" | `/en/about` | Self-stated | Medium | Verify |
| F-4 | Brief `9: work spans "digital marketplaces, online grocery, monetization, retail media and applied AI" | Brief text only | Not on the site; `journey.ts:382` names SnappMarket · Okala · Alibaba Travels as "names only; no employer internals" | Low | Verify — do not publish; confirm facts and that past employers may be named |
| F-5 | Employment dates and titles (Senior Product Manager vs Product Lead) | None published | — | Low | Verify |
| F-6 | LinkedIn: `linkedin.com/in/majid-asghari` | `/resume`, `/profile` | Link returns 200; ownership of the profile not checked | Medium | Verify |
| F-7 | Email `majid@quantiviq.xyz` | `/resume` | Address is published; delivery not tested | Medium | Verify — send a test in Stage 4 |
| F-8 | "2020 → 2026 · Iran" | `/profile` | Self-stated | Medium | Verify — confirm location stays public |
| F-9 | Professional portrait | None | — | — | Owner approval required |

## 2. Project outcome reports

| # | Claim | Current source | Evidence | Confidence | Publication status |
|---|---|---|---|---|---|
| P-1 | Phoenix: 39,538 shadow decisions · 0 unauthorized actions · $0 moved | `src/content/model/index.ts:215` + four consistent copies; origin "MISSION + BRAIN-H", artifact "—" | Public `DECISION_LEDGER.ndjson` has 2 lines; `GATE_STATUS.json` and three shadow reports contain no count | Medium (attested) | Verify — relabel OWNER-ATTESTED, or publish a sanitized count artifact |
| P-2 | Phoenix retired 2026-09-17; no opportunity cleared the economic and safety gates; no revenue transaction | `projects.ts:110`; BRAIN-H | GitHub README says "production-grade"; repository not archived, no licence | Medium | Approved on site; owner to correct the README or archive the repo |
| P-3 | Smart Trader archived; last durable event 2026-09-23T13:35:37Z | `projects.ts`, registry | Repository exists (no licence, no description) | Medium | Approved as an archived case study (attested) |
| P-4 | Free Best Router v0.1.0, 52 unit tests | `projects.ts` | GitHub: MIT; version and test count not re-read today | High (repo) · Medium (count) | Approved; re-verify the count before quoting |
| P-5 | Universal Engineering Agent: MIT reference implementation, 31 self-tests | `projects.ts` | GitHub: MIT | High · Medium (count) | Approved |
| P-6 | Company Brain: personal instance in daily use | Registry, OWNER-ATTESTED | No public repository | Medium | Approved only as attested |
| P-7 | Agent Runtime: in use, builder-operated | Registry, OWNER-ATTESTED | No public repository | Medium | Approved only as attested |
| P-8 | Lab: nine experts, two statistical heads, five gates | `/lab` | Frozen, paper-only system | Medium | Approved as a demonstration |
| P-9 | Bandpass: "a tool for making the context supplied to an AI system more visible" (brief) | Brief | README: "Context compiler for AI agents — build compact, evidence-aware Context Capsules … over MCP"; v0.1; lexical relevance; pull-based providers | High that the brief's wording is inaccurate | Not published — rewrite from the README |
| P-10 | Credence | Brief ("inspect the repository") | README: v0.2.1, "a small, complete, honest kernel — not a platform" | High | Not published — compact card |
| P-11 | "Brain" as a project with a repository (brief `7.4) | Brief | No public repository exists | — | Verify |
| P-12 | `/profile` heading: "Production systems, not side projects." | `/profile` | Two of four systems are retired or archived; one is a reference implementation | High that the heading overstates | Verify — reword |
| P-13 | `/profile`: "22 public repos", "4 documented systems" | `/profile` | GitHub API today: 22 public repositories, of which 11 are forks | High | Approved with "including forks" |

## 3. Client result evidence

| # | Claim | Current source | Evidence | Confidence | Publication status |
|---|---|---|---|---|---|
| C-1 | Clients, logos, testimonials, customer counts, revenue results | None | 0 hits in `src` | — | Do not publish |
| C-2 | Solution outcomes ("pilot target: minutes per quote") | `solutions/detail-content.ts` | Labelled "illustrative" and "not a verified customer outcome" | Medium | Approved only with the label kept |

## 4. Performance metrics

| # | Claim | Current source | Evidence | Confidence | Publication status |
|---|---|---|---|---|---|
| M-1 | Numeric statements on 22 article pages | Articles with citations | 144 outbound references: 122 OK, 2 dead, 15 blocked to bots, 5 unreachable | Medium | Verify each citation when the article is re-templated |
| M-2 | Star counts ("Phoenix 2★", Router "3★ live-verified", fallback "0★") | `journey.ts:416`, `github.ts:111-115` | GitHub today: Router 10, Phoenix 2 | Low over time | Do not publish star counts |
| M-3 | Web performance, availability or uptime figures | None | — | — | Publish only measured values with method and date |
| M-4 | Simulator: "no invented ROI numbers" | `/explore` | Labels present on the page | High | Approved |

## 5. Company facts

| # | Claim | Current source | Evidence | Confidence | Publication status |
|---|---|---|---|---|---|
| O-1 | Employees, offices, certifications, partnerships | None claimed | — | — | Do not publish unless verified |
| O-2 | `ProfessionalService` schema on 291 pages | JSON-LD in `src` | Implies a professional-service business model | Medium | Verify business model |
| O-3 | Each of the 40 solutions is deliverable as "a scoped engagement with a documented delivery path" | Solutions registry | No delivered-customer evidence (disclaimed on every page) | Medium | Verify deliverability per pillar |
| O-4 | Privacy text matches the form's data handling (hashed IP, leads file, email delivery) | `/legal/privacy`, `docs/commercial/04_LEAD_AUTH_SECURITY.md` | Not re-read line by line in this stage | Medium | Verify in Stage 4 |

## 6. Count

| Status | Claims |
|---|---:|
| Approved to publish | 11 (F-1, P-2 … P-8, P-13, M-4, C-2 — P-2 and P-13 with the noted fixes) |
| Require owner verification or a rewrite from the source | 16 (F-2 … F-8, P-1, P-9, P-10, P-11, P-12, M-1, O-2, O-3, O-4) |
| Need owner approval | 1 (F-9) |
| Must not be published | 4 (C-1, M-2, M-3, O-1) |
