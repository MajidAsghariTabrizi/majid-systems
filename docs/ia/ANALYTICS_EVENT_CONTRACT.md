# ANALYTICS_EVENT_CONTRACT.md

Taxonomy version `TAXONOMY_VERSION = '1'` (`src/lib/analytics.ts`). All events go through `qEvent(name, props)`: name and every property key must be in the `ALLOWED` allowlist; values are sanitized (≤120 chars, control chars stripped); the queue flushes to Umami (`/window.__DSH_U__`→ Umami `track`) only when `NEXT_PUBLIC_UMAMI_WEBSITE_ID` is set. No names, emails, message text, search text or chat text are ever recorded.

## Rules
1. Enumerations and catalog ids only: `domain` ∈ CATEGORIES keys, `solution` = solution id, `scenario` = simulator key, `lens` = role key, `context` ∈ {solution, system-layer, scenario, evidence, article, book}, `intent` ∈ LEAD_INTENTS, `reason` ∈ {validation, rate, server, network, idempotency_conflict}.
2. Counts are numbers cast to string (`results`, `position`, `step`).
3. `oncePerSession(key)` for view/start events: `solution_view:<id>`, `solution_finder_start_step:<step>`, `contact-start:<locale>`, `simulator_complete:<run>`.
4. Every submit has a failure twin (`*_failure` with `reason`) so drop-off is measurable.

## Event catalog (after the IA refactor; ★ = added)

| Event | Properties | Fires when | Surface |
| --- | --- | --- | --- |
| `solution_view` | solution, locale | detail mount (once/session) or card click | catalog, finder, home, related |
| ★ `solution_domain_select` | domain, locale | a domain chip/card is chosen | catalog, home `#entry`, simulator continuation |
| ★ `solution_search` | locale, results | search input settles (400 ms) — never the query | catalog |
| ★ `solution_filter` | filter, value, locale | readiness filter toggled (filter=`readiness`) | catalog |
| `solution_finder_complete` | locale | recommendations rendered | finder |
| ★ `solution_finder_start_step` | locale, step | first interaction with step n (once/session/step) | finder |
| ★ `solution_finder_recommendation_click` | solution, locale, position | a recommendation link is used | finder |
| `solution_request` / `solution_request_failure` | solution, locale (, reason) | request accepted / rejected | request page |
| `source_open` | category, sid | evidence drawer / source / citation opened | Mind, simulator, proof, lab |
| ★ `simulator_lens` | lens, locale | role perspective changed | simulator |
| ★ `simulator_complete` | scenario, locale | run reaches completed state | simulator |
| ★ `mind_context_entry` | surface, context, id | contextual "ask about this" link used | detail, simulator, books, notes |
| `mind_open`, `mind_question`, `mind_source_open`, `mind_feedback`, `mind_handoff` | (existing) | Mind interactions | Mind |
| ★ `contact_start` | intent, locale | first field focus on the contact form (once/session) | contact |
| `contact_submit_success` / `diagnostic_request` | intent, locale | accepted submit (server-confirmed) | contact |
| ★ `contact_submit_failure` | intent, locale, reason | rejected submit (client validation, 429, 5xx/network, idempotency conflict) | contact |
| ★ `leadership_contact_intent` | locale, channel (email · linkedin) | leadership contact link used | leadership |
| `nav_group_open`, `locale_switch`, `home_simulator_open`, `cta_click`, `profile_tab`, `journey_scene_view`, `lab_run`, `insights_pillar`, `solution_related_insight_click` | (existing, unchanged) | | |

Removed from surfaces: none. `home_simulator_open` remains valid (hero dialog trigger kept).

## Coverage (before → after)

| Journey step | Before | After |
| --- | --- | --- |
| Domain selection | — | `solution_domain_select` |
| Search / filter | — | `solution_search` / `solution_filter` |
| Finder recommendation used | — | `solution_finder_recommendation_click` |
| Simulator completed | — | `simulator_complete` |
| Contextual Mind entry | — | `mind_context_entry` |
| Engagement started | — | `contact_start` |
| Engagement failed | — | `contact_submit_failure` |
| Leadership contact | — | `leadership_contact_intent` |
| Shared builder tree pages | untracked | Umami + JSON-LD mounted in `(shared)/layout.tsx` |

Validation: `test/analytics*.test.ts` keeps asserting the allowlist shape (no free-text keys). Adding an event = edit `ALLOWED` + this table in the same commit.
