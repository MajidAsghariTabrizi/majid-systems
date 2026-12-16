# Stage 4 record — core pages

**STATUS: DONE on the branch (not deployed).** 2026-12-16. Merged as `30fb249` (branch commit `138fdae`, zero merge conflicts).

## What changed

| Area | Change | Files |
|---|---|---|
| What We Do hub | `/services` rewritten as the pillar hub: positioning intro, three pillar cards from the registry, one CTA | `src/app/[locale]/services/page.tsx` |
| Three pillar pages | `/services/ai-decision-intelligence`, `/services/product-strategy-and-transformation`, `/services/ai-product-engineering` — per-pillar content model: problem, what we build, included / not included, linked evidence, single CTA. Copy lives in typed content, not JSX | `src/app/[locale]/services/[pillar]/page.tsx`, `pillar-content.ts` (new) |
| Method | seven-step strip rewritten to the five steps: Understand · Validate · Design · Build · Measure | `src/app/[locale]/method/page.tsx` |
| About | rewritten as the company page (what the studio is, how it works, who it serves) | `src/app/[locale]/about/page.tsx` |
| Contact + request pages | one form component for `/contact` and the 80 solution request pages; topic select per the 32-event contract; consent field | `src/components/LeadForm.tsx`, `src/app/api/lead/route.ts` |
| Lead intents | `hiring` retired from the company flow (owner decision D2): still accepted by the API so a legacy link is never rejected, never offered in the select | `src/lib/lead/validate.ts`, `store.ts`, `notify.ts` |
| Dictionaries | EN + FA copy for all of the above | `src/content/i18n/en.ts`, `fa.ts` |
| Stage CSS | page-scoped styles for the pillar pages | `src/app/stage4.css` |

Tests added: `test/lead.test.ts`, `test/lead-store.test.ts`; `test/seo-identity.test.ts` updated for the new copy.

## Founder page leftovers closed after the merge

The merge left `/leadership` on the old hiring framing, which contradicted D2. Fixed in the follow-up commit on this branch:

| Item | Before | After |
|---|---|---|
| Eyebrow | 'FOR EXECUTIVES, FOUNDERS & HIRING TEAMS' | 'THE FOUNDER' (FA: 'بنیان‌گذار') |
| H1 | 'AI Product & Transformation Leadership.' | 'Founder of Quantiviq.' (FA: 'بنیان‌گذار کوانتیویک.') |
| Primary CTA label | 'Talk about a role' | 'Start a conversation' (FA: 'شروع یک گفتگو') |
| Closing block H2 | 'Hiring? Talk directly.' | 'Talk directly with the founder.' |
| Closing block body | 'For executive and product leadership roles…' | one-reply founder contact; hiring conversations are pointed to `/resume` |
| Both CTA links | `/contact?intent=hiring` (retired intent) | `/contact?intent=diagnostic` (an offered option) |
| Secondary link | 'Looking for transformation consulting instead? That path starts here →' | 'Explore what the studio does →' |

`hiring` still appears as a dictionary key (`profile.hiringLink`) but no page renders it.

## Verification

| Check | Result |
|---|---|
| Typecheck | exit 0 (`npm run typecheck`, after the follow-up commit) |
| Unit tests | 217 tests, 217 pass, 0 fail |
| Lead-intent contract | `LEAD_INTENT_OPTIONS` excludes `hiring` and `solution_request`; typed against the dictionaries so a missing label fails typecheck |

Not verified at this record's commit: a production build and the live browser matrix (run at Stage 8).

## Known gaps carried forward

- All new Persian copy is machine-authored and needs native review (plan A9).
- The owner-attested claims used on the pillar pages (Phoenix 39,538; Company Brain) are labelled OWNER-ATTESTED and are not repository-verified.
- `/leadership`'s body paragraph still describes 'AI transformation' as the subject matter; it was left because it states the problem space, not a company self-description.