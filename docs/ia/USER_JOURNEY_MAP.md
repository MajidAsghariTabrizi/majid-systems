# USER_JOURNEY_MAP.md

Personas and journeys from the audit (`audit/_audit_shell.md` `5, `audit/_audit_content.md` `7). Columns: current path → target path; the last column is the signal that proves the step happened (`ANALYTICS_EVENT_CONTRACT.md`).

## Persona A — Business / operations leader ("which function should think better?")

| Stage | Current (before) | Target (after) | Signal |
| --- | --- | --- | --- |
| Enter | Hero → "Explore the Simulator" (no business CTA) | Hero → **Find your solution**; or `#entry` domain card | `contact_start` later; entry = `solution_domain_select` |
| Orient | Catalog with 6 chips, state lost on refresh | `/solutions?domain=…` shareable; readiness filter; search with synonyms; result count | `solution_domain_select` · `solution_filter` · `solution_search` |
| Narrow | Finder: 3 questions, raw ids as reasons, Commerce unreachable | Finder: 4 questions (domain added), labeled reasons, fit + prerequisites, URL state survives back/forward and detail visits | `solution_finder_start_step` · `solution_finder_complete` |
| Evaluate | Detail: duplicated deliverables, 3 identical CTAs, no evidence | 13-part template with section nav; readiness + scope; evidence with lifecycle × verification; related solutions/research; "Ask about this workflow" | `solution_view` · `source_open` · `mind_context_entry` |
| Commit | Request without context; contact form without idempotency/attribution | `/request?src=finder&…` shows "Based on your selection"; one request CTA + "Discuss the problem first"; idempotent submit | `solution_request` · `contact_submit_success` · `contact_submit_failure` |
| Return | Bookmarked list resets; nothing remembers the visit | URL state restores the exact list; related solutions continue the exploration | `solution_view` (repeat, once per session) |

## Persona B — Technical evaluator / architect ("does the architecture hold?")

| Stage | Current | Target | Signal |
| --- | --- | --- | --- |
| Enter | Nav "Approach" → System or Explore (ambiguous), homepage shows 5 competing diagrams | Nav **Approach** → System (what enables it) / Living Organization (how work moves) / Method (how implemented); homepage `#how` shows ONE flow + two continue cards | `simulator_lens` · `simulator_complete` |
| Inspect | Simulator: two scenario pickers, lens changes untracked, dead end after completion | One scenario state; `simulator_lens`; after completion: Ask Mind about this scenario · Explore the related business area · evidence drawers | `simulator_complete` · `source_open` · `mind_context_entry` |
| Verify | Evidence split across Proof / Work / Lab / Engineering / Profile with contradictory status | Same pages, one registry: lifecycle × verification × scope; Phoenix = retired negative result; Agent Runtime = builder-attested; Smart Trader = archived | `source_open` |
| Continue | No path from evidence to a business conversation | Evidence → related domain (`/solutions?domain=`) → finder → contact | `solution_domain_select` |

## Persona C — Researcher / reader ("what do the ideas say?")

| Stage | Current | Target | Signal |
| --- | --- | --- | --- |
| Enter | Nav "Insights" group repeats label; books/notes under different shells | **Knowledge**: Insights · Book Library · Field notes · Ask Quantiviq Mind | `source_open` |
| Read | Article → related solution bridge exists; no Mind hand-off from articles | Keep article → solution bridge; books/notes keep "Ask Mind" (existing) | `mind_context_entry` (context=article/book) |
| Ask | Mind with 14 entry points, untyped | Same entries; contextual entries typed (surface · context · id) | `mind_context_entry` |
| Engage | Consulting CTA inside research | Research stays research; engagement only through the persistent header CTA / footer | `contact_start` |

## Persona D — Executive / recruiter ("who is this person, can I talk to them?")

| Stage | Current | Target | Signal |
| --- | --- | --- | --- |
| Enter | Founder only via About; leadership page unlinked from sitemap | Homepage `#founder` → Leadership · Journey · Work; sitemap lists `/leadership` (EN+FA) | — |
| Verify | Leadership copy mixed with consulting funnel | Leadership contact stays a separate path (email / LinkedIn), no solution-request CTA on the page | `leadership_contact_intent` (channel) |
| Act | `mailto:` unmeasured | Same `mailto:`, tracked on click | `leadership_contact_intent` |

## Cross-cutting journeys

| Journey | Rule |
| --- | --- |
| Locale switch | Deep routes keep their path (`LocaleSwitcher`); shared EN routes fall back to the localized home with query/hash preserved; EN-only content is labeled "EN" in FA |
| Back / forward | Every filterable surface (catalog, finder) writes state to the URL and restores it on `popstate` |
| Dead end | Every tool (finder, simulator, Mind, evidence) has at least one typed continuation (domain, solution, evidence, contact) |
| Engagement | One persistent CTA in the header; one engagement block per page; intents route to the right form (`INTENT_ROUTE` in `src/content/model/index.ts`) |
| Legacy URLs | 8 legacy roots already 308; 5 un-prefixed hubs added (`ROUTE_REDIRECT_MAP.csv`); no 404 for a previously working URL |
