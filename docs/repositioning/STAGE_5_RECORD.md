# Stage 5 record — work

**STATUS: DONE on the branch (not deployed).** 2026-12-16. Merged as `604c664` (branch commit `1c207dc`, zero merge conflicts).

## What changed

| Area | Change | Files |
|---|---|---|
| Work index | `/proof` rewritten as the work index: project cards from the registry, each stating what the evidence does and does not show | `src/app/[locale]/proof/page.tsx` |
| Case-study template | `/work/[slug]` gained the evidence and limitations blocks plus repository links; `src/app/(shared)/work/[slug]/page.tsx` (508-line diff) |
| Work list | `/work` reworked as the case-study list | `src/app/(shared)/work/page.tsx` |
| New studies | Bandpass and Credence written from their public repositories' READMEs, not from the brief | `src/content/open-source-projects.ts` (new, 237 lines), `src/content/projects.ts`, `src/content/model/index.ts` |
| Phoenix label | the 39,538 figure is labelled OWNER-ATTESTED, dated, and its retirement (2026-09-17) is stated; the repository fix is recorded | `docs/repositioning/PHOENIX_REPOSITORY_FIX.md` |
| Profile heading | reworded away from the hiring title | `src/app/(shared)/profile/page.tsx`, `src/content/journey.ts` |
| Sitemap | the two new studies and the pillar pages added, dated by their GitHub releases | `src/app/sitemap.ts` |
| Dictionaries | EN + FA copy updates | `src/content/i18n/en.ts`, `fa.ts` |

Raw evidence collected in `docs/repositioning/raw/`: `stage5-github-facts.json` (repository metadata), the seven `stage5-readme-*.md` snapshots, and `stage5-test-counts.json`.

## Verification

| Check | Result |
|---|---|
| Typecheck | exit 0 |
| Unit tests | 217 tests, 217 pass, 0 fail (adds `test/work.test.ts`, 4 of its assertions cover bandpass and credence) |
| Sitemap | `/work/bandpass` and `/work/credence` are emitted (`src/app/sitemap.ts:227`) |
| New study pages | HTTP 200 in the local crawl (Stage 8) |

## Known gaps carried forward

- The two new studies are English only; the Persian index falls back to the shared tree, which is the documented behaviour for `/work/*`.
- A9: no Persian native review yet for the rewritten `/proof` copy.
- `docs/ia` release records were not touched by this stage.