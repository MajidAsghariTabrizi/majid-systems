# TARGET_INFORMATION_ARCHITECTURE.md

Principle: every page answers ONE of the five product questions; the five primary groups are the five questions.

| Question | Primary group | Canonical routes (unchanged URLs) | What belongs here | What must NOT live here |
| --- | --- | --- | --- | --- |
| 1. What business problem can you solve for me? | **Solutions** | `/{l}/solutions` (catalog, URL state `?domain&q&readiness`) · `/{l}/solutions/find` (finder, URL state) · `/{l}/solutions/[slug]` (13-part template) · `/{l}/solutions/[slug]/request` (noindex) | 40 solutions in 6 domains, readiness states, finder, contextual request | Services, method, founder content |
| 2. How does the approach work? | **Approach** | `/{l}/system` (architecture, 8 layers) · `/{l}/explore` (Living Organization simulator) · `/{l}/method` (7 steps + learning block) · `/{l}/services` (4 ways to work) | System = what enables it; Living Organization = operating logic; Method = how it is implemented; Services = how a customer engages | Marketing evidence lists, résumé |
| 3. What evidence supports it? | **Evidence** | `/{l}/proof` (overview) · `/work` + `/work/[slug]` (built systems, archive) · `/engineering` (repositories) · `/open-source` · `/{l}/lab` (experiments) | One evidence registry: lifecycle status × verification level × scope; negative results kept | Customer results that do not exist; "production" implying commercial deployment |
| 4. What can I explore? | **Knowledge** | `/{l}/insights` (+ topics, articles) · `/{l}/insights/books` · `/notes` (field notes) · `/{l}/mind` (utility + contextual entries) · `/{l}/mind/flows` | Articles by pillar, books with questions, notes, Mind as intelligence layer over the same content | Consulting CTAs inside research |
| 5. Who is responsible, how do I engage? | **About** | `/{l}/about` (founder) · `/{l}/leadership` (executives/recruiters, own contact path) · `/journey` · `/profile` · `/resume` (legacy shared tree, same shell) | Founder credibility, leadership, career, résumé; recruitment path separate from consulting | Solution requests forced onto recruiters |

Shared capabilities (not groups): **Quantiviq Mind** (floating launcher on every page + contextual entries) and the **engagement system** (one CTA "Start a conversation", intent model `solution_request · diagnostic · rebuild-function · infrastructure · partnership · hiring · other`).

## Navigation model (single source: `src/content/nav.ts`)

| Group | Items (dropdown, one level) |
| --- | --- |
| Solutions | All solutions · Find your solution · *By business area:* Sales · Finance & Cash · Operations · Customer Experience · Enterprise AI · Commerce Intelligence (→ `/solutions?domain=`) |
| Approach | System · Living Organization (→ `/explore`) · Method · Services |
| Evidence | Evidence overview (→ `/proof`) · Built systems (→ `/work`) · Engineering & repositories · Open source · Laboratory (→ `/lab`) |
| Knowledge | Insights · Book Library · Field notes (→ `/notes`) · Ask Quantiviq Mind |
| About | Founder (→ `/about`) · Leadership · Journey · Builder Profile · Résumé |
| CTA | Start a conversation → `/{l}/contact` (hidden on the homepage per the content freeze; the homepage has its own business CTA) |

Rules: the same five groups in the header, the mobile sheet and the footer on ALL public layouts (locale, shared builder tree); active state = exact path for hubs, owning group for details (`activeGroup`); shared (unlocalized) routes are linked directly with an "EN" badge in FA; Mind is never a top-level group.

## Homepage = routing layer (8 sections, ids for anchors)

| # | Section | Source of content | CTA |
| --- | --- | --- | --- |
| 01 Positioning (`lo-hero`) | existing hero copy + mini simulator + hero tree | primary **Find your solution** (→ `/solutions/find`), secondary **Explore the Simulator** (hero dialog) |
| 02 Business entry points (`#entry`) | 6 domain cards (count of solutions each) + finder card | `/solutions?domain=…` · `/solutions/find` |
| 03 Curated solutions (`#solutions`) | 5 documented-delivery-path solutions, one per domain (`curatedSolutions`) | solution detail · All 40 solutions |
| 04 How Quantiviq works (`#how`) | ONE visualization: SystemFlow (operating logic) + authority note; two continue cards: Living Organization, System | `/explore#simulator` · `/system` |
| 05 Evidence (`#evidence`) | `curatedEvidence`: lifecycle × verification labels, canonical links | `/proof` · record pages |
| 06 Engagement method (`#method`) | 7 method steps + method close | `/method` · `/services` |
| 07 Founder (`#founder`) | `home2.founderEyebrow`, hero body copy | Leadership · Journey · Work |
| 08 Next action (`lo-closing`) | closing copy + atmosphere | **Discuss your organization** (→ `/contact`) · **Ask Quantiviq Mind** (curated question) |

Removed from the homepage (content preserved elsewhere): full tree section (hero tree + `/system`), embedded full simulator (→ `/explore`; hero dialog kept), decorative "experience" plate, "intelligence" list (→ `/method` as "What the method preserves").

## Route changes

None removed. Added: 308 redirects for un-prefixed `/insights /solutions /mind /leadership /explore` → locale path (`ROUTE_REDIRECT_MAP.csv`). Filter/finder state lives in query strings (shareable, back/forward safe). All legacy URLs stay canonical.
