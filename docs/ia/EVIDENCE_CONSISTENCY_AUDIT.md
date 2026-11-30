# EVIDENCE_CONSISTENCY_AUDIT.md

Sources: `audit/_audit_content.md` `4 (line-verified), registries under `src/content` (Observed 2026-11-30). Canonical vocabulary now defined once in `src/content/model/index.ts` (`EVIDENCE`): **lifecycle** (released · in-use · reference · retired · archived · experimental) × **verification** (PUBLICLY_VERIFIED · OWNER-ATTESTED · DEMONSTRATION) × **scope** (where it runs / ran) + `lastVerified` (null = no date).

## System-by-system verdicts

| System | Canonical status (registry) | Verification | Contradictions found (file:line) | Resolution in this refactor |
| --- | --- | --- | --- | --- |
| **Phoenix** | `retired` 2026-09-17 — disciplined shutdown, measured negative result (`projects.ts:47-48,109-110`; `quantiviq.ts:371-377`; `en.ts:471`) | PUBLICLY_VERIFIED — 39,538 decisions · 0 unauthorized · $0 moved (4 consistent copies) | `openSource.ts:41` "Production-grade … financial intelligence and execution system" (no retirement) · `github.ts:60-62` fallback "Production-grade…", `archived: false` · `projects.ts:122` topic `production-ready` · `journey.ts:426` `kind: 'PRODUCTION'` under AGENT RUNTIME · `notes.ts:19-51` present tense (dated 2026-09, pre-retirement) | ✅ stale descriptions/topics/kind aligned to `retired`; notes get a dated editor note ("written before retirement on 2026-09-17") instead of rewriting history; registry entry lifecycle=retired, lastVerified=2026-09-17 |
| **Smart Trader** | `archived` — production data stream frozen 2026-09-23 (`projects.ts:131-132,189-190`) | OWNER-ATTESTED (profile honesty note) | Notes `notes.ts:94,139` present tense (dated); honesty note exists in 3 hand-written copies (`quantiviq.ts:393`, `en.ts:347`, `profile/page.tsx:237`) — consistent | ✅ registry entry archived + date; copies kept (consistent), noted for a later single-source |
| **Agent Runtime / DeepSeek Harness** | in use, builder-operated (`quantiviq.ts:353-354`, `living-organization.ts:17-18`) | OWNER-ATTESTED | `/proof` says `PRODUCTION` with `statusKind: 'ok'`; `meta.proof` "production agent runtime" (`en.ts:120`); leadership chip "Production agent kernel" (`en.ts:269`) conflates UEA (a reference implementation) | ✅ registry: lifecycle=in-use, verification=OWNER-ATTESTED, scope "Builder-operated; no customer deployment claimed"; `/proof` label aligned to the living-organization wording ("Builder-attested runtime"); leadership chip → reference implementation wording (EN+FA) |
| **Company Brain** | personal instance in daily use; org-wide layer is design (`quantiviq.ts:344-345`, `living-organization.ts:23-24`) | OWNER-ATTESTED | OS layer 06 (`quantiviq.ts:183`, `en.ts:438`) reads as deployed org-wide | ✅ registry scope "Personal instance; not deployed organization-wide"; layer copy kept (design description), scope stated on evidence surfaces |
| **Model Router (free-best-router)** | `released` v0.1.0, 52 deterministic unit tests (`projects.ts:199-200,216`) | PUBLICLY_VERIFIED ("CI green" = point-in-time, no date) | GitHub fallback 0★ pushed 2026-09-03 (`github.ts:111-115`) vs journey "3★ live-verified" (`journey.ts:416`) — `Unknown` which is current offline; start date 2026-08 (`projects.ts:281`) vs era 2025 (`journey.ts:404`) | ⚠️ dates: journey era kept as narrative period, project start kept as registry date; star counts = live GitHub at runtime (documented, not fixed) |
| **Universal Engineering Agent** | `reference-implementation`, MIT, 31 self-tests (`projects.ts:287-288,302`) | PUBLICLY_VERIFIED | 9-stage kernel (`projects.ts:296`, `architecture.tsx:70-73`) vs 8 (`journey.ts:831-834` UEA_LIFECYCLE, `notes.ts:124`) | ✅ documented: 9 stages incl. hygiene; journey list = 8 mission stages without hygiene — wording aligned where it says "lifecycle" (not changed otherwise) |
| **Decision Intelligence Lab** | synthetic experiments, 9 experts, 5 gates, verdicts VALIDATED / NOT_ESTABLISHED | DEMONSTRATION | none | ✅ registry lifecycle=experimental, scope "Synthetic data" |
| **Living Organization simulator** | 4 synthetic scenarios, conceptual values | DEMONSTRATION | none (labels present) | ✅ registry experimental |

## Evidence→surface matrix (after)

| Surface | Before | After |
| --- | --- | --- |
| `/proof` | 7 primitives with mixed status vocab | primitives + lifecycle/verification labels from the registry (same page, no new claims) |
| `/work` + `/work/[slug]` | `ProjectStatus` vocabulary | unchanged copy for Phoenix/Smart Trader (already canonical); stale descriptions fixed at source |
| Homepage `#evidence` | none | 5 registry items with status chips + canonical links |
| Solution detail | none | `evidenceForSolution()` (domain match, non-experimental first) |
| Leadership chips | "Production agent kernel" | reference-implementation wording |

## Not known
- Which GitHub star count is current (fallback vs live) — runtime data, offline `n/a`.
- Whether "CI green" still holds on 2026-11-30 — no date recorded in content; `lastVerified` stays `null`.
