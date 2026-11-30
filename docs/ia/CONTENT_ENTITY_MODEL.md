# CONTENT_ENTITY_MODEL.md

Implementation: `src/content/model/index.ts` (typed view layer; NO new content store). Relationship chain: **business problem → solution → workflow → system capability → evidence → research → engagement**.

## Entities

| Entity | Count | Canonical source | Key fields | Relations |
| --- | ---: | --- | --- | --- |
| BusinessDomain (`SolutionCategory`) | 6 | `src/content/solutions/index.ts` `CATEGORIES` | key, label{en,fa} | 1–n Solution, 1–n EvidenceItem.domains, simulator scenario → domain (T), finder step 4 |
| Solution (`SolutionEntry` → `SolutionView`) | 40 (8 documented / 32 discovery) | `entries-{a,b,c,d}.ts` + `detail-content.ts` | id, title, oneLiner, problem, buyer, capabilities, outcome, tags{outcomes,bottlenecks,types}, articles, related, flagship{before,after,inputs,deliverables,faq}, readiness{documented,discovery}, readinessLabel, readinessHint, route | n–n Evidence (by domain), n–n Article (`articles[]`), n–n Solution (`related[]` + `relatedSolutions()` by shared tags), 1 ContactIntent (solution_request) |
| Workflow / Flow | 12 | `knowledge registry` (`/mind/flows`) | id, title, steps | Flow → SystemLayer; homepage `#how` uses `home.flow` (SystemFlow) |
| SystemLayer (Organization OS) | 8 | `i18n system.osLayers` (canonical; `quantiviq.ts` copy retired from use) | num, name, role, detail | Layer → Evidence (`EvidenceItem.layers`), → Flow |
| MethodStep | 7 | `i18n method.stages` | title, note | Method → Service offers (`services.offers`) |
| EvidenceItem | 8 (registry) over 7 primitives + 4 projects + lab + simulator | `model EVIDENCE` (reconciles `projects.ts` lifecycle, `PRIMITIVES` / `i18n proof.items` verification) | id, kind, title, summary, lifecycle{released,in-use,retired,archived,reference,experimental}, verification{PUBLICLY_VERIFIED,OWNER-ATTESTED,DEMONSTRATION}, scope, measured, publicInspectable, lastVerified, route, layers, domains | Evidence → Solution (`evidenceForSolution`), → Layer, → Article (research) |
| Scenario (simulator) | 4 | `src/content/simulator.ts` | key, label, signals, gates | Scenario → Domain, → Evidence (drawers), → Mind question |
| Article / Book / Note | 20×2 / 10 / 10 | `insights.ts`, `knowledge.ts`, `notes.ts` | slug, pillar, questions | Article → Solution (`ArticleSolutionBridge`), Book → Mind question, Note → Mind |
| ContactIntent | 7 | `model INTENT_ROUTE` | intent, route, params | Intent → form (contact or request) with carried context (src, solution, domain, finder answers as enumerations) |
| NavigationGroup / NavItem | 5 / 27 | `src/content/nav.ts` | key, label{en,fa}, href, shared, group (sub-label) | consumed by Header, mobile sheet, Footer on all layouts |

## Rules

1. One definition per concept: layers and steps are read from the dictionaries (`systemLayers()` / `methodSteps()`); registries only reference them.
2. Relations are derived from ids/tags that already exist (`tags.bottlenecks`, `tags.outcomes`, `category`, `articles`, `related`) — never from similarity or LLM inference.
3. Readiness is a field (`readiness` + `readinessHint`), not a badge sentence: "documented delivery path ≠ shipped product ≠ verified deployment".
4. Evidence carries three independent dimensions — lifecycle (is it alive?), verification (how do we know?), scope (where did it run?) — and a date when a date exists; `null` means "not verified / no date", never "verified today".
5. New strings only as structural connective tissue, always EN + FA, defined once (homepage: `ia` in `[locale]/page.tsx`; nav: `nav.ts`; model labels: `model/index.ts`).

## Diagram

```mermaid
flowchart LR
  D[BusinessDomain] -->|1..n| S[Solution]
  S -->|tags/articles| A[Article · Book · Note]
  S -->|domain| E[EvidenceItem]
  S -->|request| C[ContactIntent]
  F[Flow] --> L[SystemLayer]
  L -->|layers| E
  M[MethodStep] --> V[Service offer]
  SC[Scenario] -->|domain| D
  SC -->|drawers| E
  E -->|canonical record| R[Route]
```
